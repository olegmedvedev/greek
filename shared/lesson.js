// Lesson engine: a comic detective story built from three kinds of tasks.
//   pairs - warm-up: match a Greek form with its meaning (made from the intro cards)
//   pick  - choose the word that fits the dialogue
//   build - put the words of a phrase from the scene back in order
// A wrong pick comes back at the end of the lesson, and too many mistakes leave the case unsolved.
import { art, burst, scenery, speaker } from './art.js';
import { LESSONS } from './lessons.js';
import './offline.js';
import { clearRun, current, esc, loadRun, saveRun, saveStars, stars } from './store.js';
import { filled, spoken, voiceUrl } from './voice.js';

const MUTE_KEY = 'greek-muted';
let muted = localStorage.getItem(MUTE_KEY) === '1';

let ac;
function beep(from, to, dur, delay = 0, vol = 0.15) {
  if (muted) return;
  ac ??= new AudioContext();
  wake();
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + delay;
  o.type = 'triangle';
  o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g); g.connect(ac.destination);
  o.start(t); o.stop(t + dur);
}
/**
 * A browser suspends the audio context when the page goes to the background, and does not wake it on return:
 * without this the game stays silent for a player who comes back to an unfinished lesson.
 * Sounds scheduled while it is still waking play as soon as it runs.
 */
function wake() {
  if (ac.state === 'running') return;
  ac.resume().catch(err => {
    // The browser may refuse outside a tap, or the context may be closing. Nothing to do then:
    // the next tap tries again. Anything else is a real fault.
    if (err.name !== 'NotAllowedError' && err.name !== 'InvalidStateError') throw err;
  });
}
const chord = (notes, dur, step, vol) => notes.forEach((n, i) => beep(523 * 2 ** (n / 12), 523 * 2 ** (n / 12), dur, i * step, vol));
const sfx = {
  click: () => beep(500, 700, 0.06, 0, 0.08),
  tick: () => beep(700, 900, 0.07, 0, 0.1),
  good: () => chord([0, 4, 7], 0.18, 0.08),
  bad: () => beep(300, 150, 0.2, 0, 0.1),
  fanfare: () => chord([0, 4, 7, 12], 0.25, 0.11, 0.18),
};

/** A short message over the game, for problems the player should know about. */
function notify(text) {
  document.querySelector('.toast')?.remove();
  const el = Object.assign(document.createElement('p'), { className: 'toast', textContent: text });
  el.setAttribute('role', 'alert');
  document.body.append(el);
  setTimeout(() => el.remove(), 6000);
}

// ---- phrases: a recording first, the device's own Greek voice as the fallback
let playing;
/** Says a Greek phrase. Must be called from a tap, or browsers refuse to make a sound. */
function say(text) {
  if (muted) return;
  playing?.pause();
  window.speechSynthesis?.cancel();
  const audio = playing = new Audio(voiceUrl(text));
  audio.play().catch(err => {
    // a newer phrase interrupted this one before it started
    if (err.name === 'AbortError') return;
    // No recording for this phrase, it is not saved for offline use yet, or the device cannot play it:
    // let the device's own voice try.
    if (err.name === 'NotSupportedError' || err.name === 'NotAllowedError') return speak(text);
    throw err;
  });
}
const greekVoice = () => window.speechSynthesis?.getVoices().some(v => v.lang.startsWith('el'));
function speak(text) {
  // a non-Greek voice would mangle the words, so without one the player is told instead
  if (!greekVoice()) return notify('Эту фразу сейчас не удалось проиграть. Проверь интернет и нажми ещё раз.');
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'el-GR'; u.rate = 0.85;
  u.onerror = e => {
    // these two only mean that a newer phrase replaced this one
    if (e.error === 'interrupted' || e.error === 'canceled') return;
    notify(`Не получилось произнести фразу (${e.error}). Загляни в «Проверку звука» на главной странице.`);
  };
  // cancel, then speak: cancelling also clears a queue that got stuck
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
}
/**
 * Fetches a lesson's recordings ahead of time: they then play at once, and the service worker keeps them,
 * so a lesson that was opened online can be heard offline.
 */
function warm(texts) {
  for (const text of texts) {
    fetch(voiceUrl(text)).catch(err => {
      // offline: nothing to fetch now, the phrase is fetched when it is first played
      if (err.name !== 'TypeError') throw err;
    });
  }
}

/** Finger-sized listen button. */
const listen = text => `<button class="say" data-say="${esc(text)}" aria-label="Послушать">${speaker()}</button>`;

const ruLine = r => r.ru.split('\n')[0].replace(/^— /, '');
// word chips are shown without the punctuation that would give the order away
const bare = w => w.replace(/[.,;!…]+$/, '');
const CHEERS = ['Μπράβο!', 'Σωστά!', 'Τέλεια!'];
const PAIRS_PER_BOARD = 4;
const CHEER_EVERY = 5; // tasks between two pep talks
const WRONG_PAUSE_MS = 900; // long enough that tapping every button is slower than reading

const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export function runLesson(L) {
  const me = current();
  // progress is saved per player, so one has to be picked on the home page first
  if (!me) { location.replace('../?to=' + L.id); return; }
  const app = document.getElementById('app');
  // a round may bring its own scene, words and help: the practice page mixes rounds of several lessons
  let nth = 0;
  const rounds = L.scenes.flatMap(scene => scene.rounds.map(r => ({ scene, words: L.words, help: L.helps?.[nth++], ...r })));
  for (const r of rounds) {
    if (!r.q.includes('___') || !r.help || r.opts.includes(r.ok) || [r.ok, ...r.opts].some(w => !r.words[w])) throw new Error('Bad round: ' + r.q);
  }
  const warmups = L.warmups ?? (L.intro.cards.length ? [L.intro.cards.map(c => [c.gr, c.ru])] : []);
  const cardsHtml = `<div class="cards">${L.intro.cards.map(c => `<button class="card" data-say="${esc(c.ex)}">
    <b>${c.gr}</b><span>${c.ru}</span><em>${c.ex}<i class="spk">${speaker()}</i></em><small>${c.exRu}</small></button>`).join('')}</div>`;

  const rules = document.createElement('dialog');
  rules.className = 'rules';
  rules.innerHTML = `<h2 class="comic">${L.intro.title}</h2><p class="lead">${L.intro.text}</p>${cardsHtml}
    <p class="note">${L.intro.tip}</p><form method="dialog"><button class="btn">Понятно</button></form>`;
  document.body.append(rules);

  // S is the run: it is saved with the player and survives closing the app. T is the task on screen and is not saved.
  // the signature drops a saved run if the lesson's questions have changed since
  const sig = rounds.map(r => r.ok).join('|');
  let S, T, pauseUntil = 0;
  const save = () => { if (!L.practice) saveRun(L.id, S); };
  const task = () => S.tasks[S.pos];

  function newRun() {
    // once the case is solved the story is known, so on a replay the questions come in a new order
    const replay = !L.practice && stars(L.id) > 0;
    const tasks = [], built = [];
    let ri = 0, earlier = null;
    L.scenes.forEach((scene, si) => {
      const ids = scene.rounds.map(() => ri++);
      for (const id of replay ? shuffle([...ids]) : ids) tasks.push({ type: 'pick', ri: id });
      // The phrase to build comes from the scene before, when there is one: recalling teaches more than copying.
      // Never the same phrase twice in a lesson.
      const size = id => filled(rounds[id]).split(' ').length;
      const fresh = list => list.filter(id => !built.includes(id));
      const pool = earlier && fresh(earlier).length ? fresh(earlier) : fresh(ids);
      // 3-6 words: long enough to think about, short enough to fit on a phone
      const handy = pool.filter(id => size(id) >= 3 && size(id) <= 6);
      const pick = handy.length ? shuffle(handy)[0] : pool.reduce((a, b) => size(b) < size(a) ? b : a);
      built.push(pick);
      tasks.push({ type: 'build', ri: pick, si });
      earlier = ids;
      // a warm-up is a change of activity, so it sits between scenes rather than right after the intro cards
      const w = warmups[si];
      if (w) tasks.push({ type: 'pairs', wi: si, pick: shuffle(w.map((_, k) => k)).slice(0, PAIRS_PER_BOARD) });
    });
    S = { sig, tasks, pos: 0, dirty: [], missed: [] };
    startTask();
  }

  function startTask() {
    save();
    const t = task();
    T = { dirty: false, done: false, hint: '', mood: 'fresh' };
    if (t.type === 'pick') { T.tried = []; T.order = shuffle([rounds[t.ri].ok, ...rounds[t.ri].opts]); }
    if (t.type === 'build') {
      T.words = filled(rounds[t.ri]).split(' ');
      T.placed = [];
      T.miss = 0;
      T.order = T.words.map((_, k) => k);
      for (let n = 0; n < 5 && T.order.every((k, at) => k === at); n++) shuffle(T.order);
    }
    if (t.type === 'pairs') { T.right = shuffle([...t.pick]); T.matched = []; T.sel = null; T.wrong = null; }
    render();
  }

  /** The task no longer counts as clean; a wrong pick also sends the question to the end of the lesson. */
  function soil(mistake) {
    const t = task();
    if (!T.dirty) { T.dirty = true; if (!t.again) S.dirty.push(S.pos); }
    if (t.type === 'pick') {
      if (!S.missed.includes(t.ri)) S.missed.push(t.ri);
      if (mistake && !S.tasks.slice(S.pos + 1).some(x => x.again && x.ri === t.ri)) S.tasks.push({ type: 'pick', ri: t.ri, again: true });
    }
    save();
  }

  function title() {
    // the story so far, told as a three-panel comic that appears panel by panel
    const frame = (p, k) => `<div class="frame bg-${p.bg}" style="--delay:${k * 0.5}s">${scenery(p.bg)}
      <div class="caption">${p.text}</div>
      <div class="row"><span class="figs">${p.cast.map(c => art[c]).join('')}</span>${p.say ? `<div class="bubble" data-say="${esc(p.say)}" role="button" tabindex="0">${p.say}<small>${p.sayRu}</small>${listen(p.say)}</div>` : ''}</div>
    </div>`;
    app.innerHTML = `<section class="screen title story">
      <div class="kicker">${L.kicker}</div>
      <h1 class="comic">${L.title}</h1>
      <div class="strip">${L.comic.map(frame).join('')}</div>
      <button class="btn" data-act="${L.intro.cards.length ? 'intro' : 'start'}">Начать</button>
      <a class="link" href="../">Все уроки</a>
    </section>`;
  }

  // The rule is met one card at a time: guess first, then turn the card over.
  // Slide 0 is the rule itself, then one slide per card, then the tip.
  let I;
  function intro(k = 0, open = false) {
    I = { k, open };
    const cards = L.intro.cards, last = cards.length + 1, c = cards[k - 1];
    const talk = text => `<div class="bubble">${text}</div><div class="hero">${art.cat}</div>`;
    const next = '<button class="btn" data-act="slide">Дальше →</button>';
    let stage, action;
    if (k === 0) {
      stage = talk(L.intro.text);
      action = next;
    }
    else if (k === last) { stage = talk(L.intro.tip); action = `<button class="btn" data-act="start">${L.startLabel}</button>`; }
    else if (open) {
      stage = `<div class="flip back" data-act="slide" role="button" tabindex="0"><b>${c.gr}</b><strong>${c.ru}</strong><em>${c.ex}</em><small>${c.exRu}</small><span class="tap">нажми ещё раз — и дальше</span>${listen(c.ex)}</div>`;
      action = next;
    } else {
      stage = `<button class="flip front" data-act="flip"><b>${c.gr.replace(/ (?:<i>)?·(?:<\/i>)? /g, '<br>')}</b><span>${L.intro.ask ?? 'Что это значит?'}</span></button>`;
      action = '<p class="task">Угадай и нажми на карточку!</p>';
    }
    app.innerHTML = `<section class="screen learn">
      <div class="learn-top">${k ? '<button class="link" data-act="unslide">← Назад</button>' : `<span class="kicker">${L.intro.title}</span>`}<button class="link" data-act="start">Пропустить</button></div>
      <div class="dots">${Array.from({ length: last + 1 }, (_, n) => `<i class="${n <= k ? 'on' : ''}"></i>`).join('')}</div>
      <div class="stage">${stage}</div>
      <div class="actions">${action}</div>
    </section>`;
  }

  const topBar = () => `<div class="top-bar">
    <a class="ico" href="../" aria-label="Выйти к списку уроков">✕</a>
    <div class="bar"><i style="width:${Math.round(100 * (S.pos + (T.done ? 1 : 0)) / S.tasks.length)}%"></i></div>
    <span class="steps">${S.pos + 1} из ${S.tasks.length}</span>
    ${L.intro.cards.length ? '<button class="ico" data-act="rules" aria-label="Показать правило">?</button>' : ''}
    <button class="ico" data-act="mute" aria-label="${muted ? 'Включить звук' : 'Выключить звук'}" aria-pressed="${muted}">${speaker(!muted)}</button>
  </div>`;
  const crib = L.intro.cards.length ? '<button class="aid" data-act="rules">📖 Шпаргалка</button>' : '';
  const nextBtn = () => `<button class="btn" data-act="next">${S.pos + 1 < S.tasks.length ? 'Дальше →' : 'Готово!'}</button>`;

  function sceneHtml(s, caption, left, sayLeft, reply) {
    return `<div class="scene bg-${s.bg} ${T.mood}">${scenery(s.bg)}
      <div class="caption">${caption}</div>
      <div class="talk">
        <div class="bubble left" ${sayLeft ? `data-say="${esc(sayLeft)}" role="button" tabindex="0"` : ''}>${left}${sayLeft ? listen(sayLeft) : ''}</div>
        ${reply ? `<div class="bubble right" data-say="${esc(reply)}" role="button" tabindex="0">${reply}${listen(reply)}</div>` : ''}
      </div>
      <div class="cast">
        <div class="char">${art.cat}</div>
        <div class="char">${art[s.who]}<span class="name">${s.name}</span></div>
      </div>
      ${T.done ? `<div class="burst">${burst(CHEERS[S.pos % CHEERS.length])}</div>` : ''}
    </div>`;
  }

  function pickHtml(t) {
    const r = rounds[t.ri];
    const q = r.q.replace('___', T.done ? `<b class="fill">${r.ok.replace(/^-/, '')}</b>` : '<b class="gap">?</b>');
    const panel = T.done
      ? `<p class="ru">${r.ru}</p>${nextBtn()}`
      : `<p class="task ${T.hint ? 'hint' : ''} ${T.mood === 'bad' ? 'bad' : ''}">${T.hint || (t.again ? '<b>Повторение.</b> Этот вопрос уже был — вспомни! ' : '') + (r.task ?? L.task)}</p>
         <div class="opts ${T.order.some(o => o.length > 8 || o.includes(' ')) ? 'long' : ''} ${Date.now() < pauseUntil ? 'wait' : ''}">${T.order.map(o => `<button class="opt" data-pick="${esc(o)}" ${T.tried.includes(o) ? 'disabled' : ''}>${o}</button>`).join('')}</div>
         <div class="aids">${T.helped ? '' : '<button class="aid" data-act="help">💡 Подскажи</button>'}${crib}</div>`;
    const caption = t.again ? 'Повторение. Этот вопрос уже был — вспомни!' : r.scene.caption;
    return sceneHtml(r.scene, caption, q, T.done && filled(r), r.a) + `<div class="panel">${panel}</div>`;
  }

  function buildHtml(t) {
    const r = rounds[t.ri];
    const said = T.placed.map(k => T.words[k]).join(' ');
    const left = T.done ? `<span class="fill">${said}</span>` : `${said} <b class="gap">…</b>`;
    const nudge = T.miss >= 2 ? T.placed.length : -1;
    const tip = T.miss >= 2 ? 'Смотри: нужное слово подсвечено.' : T.miss ? 'Не то слово. Перечитай перевод: что идёт дальше?' : '';
    const panel = T.done
      ? `<p class="ru">${r.ru}</p>${nextBtn()}`
      : `<p class="task">Собери фразу: <b>«${ruLine(r)}»</b>${tip ? `<small>${tip}</small>` : ''}</p>
         <div class="chips ${T.mood === 'bad' ? 'bad' : ''}">${T.order.map(k => `<button class="chip ${k === nudge ? 'next' : ''}" data-word="${k}" ${T.placed.includes(k) ? 'disabled' : ''}>${bare(T.words[k])}</button>`).join('')}</div>`;
    // The phrase may come from an earlier talk. The scene shown is that talk's, or the picture would not match the words.
    const caption = L.scenes[t.si] === r.scene || L.practice ? 'Кот записывает в блокнот. Помоги собрать фразу!' : `Кот вспоминает разговор: ${r.scene.name}. Что он спрашивал?`;
    return sceneHtml(r.scene, caption, left, T.done && filled(r), r.a) + `<div class="panel">${panel}</div>`;
  }

  function pairsHtml(t) {
    const items = warmups[t.wi];
    const cell = (side, k) => {
      const state = T.matched.includes(k) ? 'done' : T.sel?.side === side && T.sel.k === k ? 'sel' : T.wrong?.[side] === k ? 'bad' : '';
      return `<button class="pair ${side === 'L' ? 'gr' : 'ru'} ${state}" data-pair="${side}:${k}" ${state === 'done' ? 'disabled' : ''}>${items[k][side === 'L' ? 0 : 1]}</button>`;
    };
    return `<div class="warm">
        <div class="caption">Перерыв на разминку! Найди пару: нажми слово слева, потом его значение справа.</div>
        <div class="pairs">${t.pick.map((k, row) => cell('L', k) + cell('R', T.right[row])).join('')}</div>
      </div>
      <div class="panel">${T.done ? `<p class="ru">Отлично! Идём дальше.</p>${nextBtn()}` : `<p class="task">Не помнишь? Подсмотри в шпаргалку.</p><div class="aids">${crib}</div>`}</div>`;
  }

  function render() {
    const t = task();
    app.innerHTML = `<section class="screen play">${topBar()}${t.type === 'pick' ? pickHtml(t) : t.type === 'build' ? buildHtml(t) : pairsHtml(t)}</section>`;
  }

  /** A breather between tasks: praise, and how much is done and left. */
  function cheer() {
    save();
    const done = S.pos, left = S.tasks.length - S.pos, part = done / S.tasks.length;
    const slips = S.dirty.filter(p => p >= done - CHEER_EVERY).length;
    const [word, text] = slips >= 3 ? ['Κουράγιο!', 'Ошибаться не страшно — так и учатся! Если трудно, загляни в правило: кнопка «?» наверху.']
      : part < 0.4 ? ['Μπράβο!', 'Отличное начало! Ты настоящий детектив.']
      : part < 0.7 ? ['Τέλεια!', 'Половина пути позади! Так держать.']
      : ['Λίγο ακόμα!', 'Осталось совсем чуть-чуть. Финал уже близко!'];
    app.innerHTML = `<section class="screen title story cheer">
      <div class="frame final bg-${L.end.bg}" style="--delay:0s">${scenery(L.end.bg)}
        <div class="sticker">${burst(word)}</div>
        <div class="row"><span class="figs">${art.cat}</span></div>
      </div>
      <p class="note">${text}</p>
      <div class="path">
        <div class="bar"><i style="width:${Math.round(100 * part)}%"></i></div>
        <b>Пройдено: ${done} из ${S.tasks.length}</b><span>Осталось: ${left}</span>
      </div>
      <button class="btn" data-act="go">Дальше →</button>
      <a class="link rest" href="../">Отдохнуть и продолжить потом</a>
    </section>`;
    sfx.fanfare();
  }

  function end() {
    if (!L.practice) clearRun(L.id);
    const total = S.tasks.filter(t => !t.again).length, bad = S.dirty.length;
    const won = bad <= 1 ? 3 : bad <= 3 ? 2 : bad <= total * 0.7 ? 1 : 0;
    if (won && !L.practice) saveStars(L.id, won);
    const next = LESSONS.find(l => l.n === L.id + 1);
    const review = S.missed.map(ri => `<li><b>${filled(rounds[ri])}</b><span>${ruLine(rounds[ri])}</span></li>`).join('');
    app.innerHTML = `<section class="screen title story finale">
      <div class="kicker">${L.kicker}</div>
      <h1 class="comic">${won ? L.end.title : 'Дело не раскрыто!'}</h1>
      <div class="stars">${'★'.repeat(won)}<span>${'★'.repeat(3 - won)}</span></div>
      <div class="frame final ${won ? '' : 'lost'} bg-${L.end.bg}" style="--delay:0s">${scenery(L.end.bg)}
        <div class="row"><span class="figs">${(won ? L.end.cast : ['cat', 'mystery']).map(k => art[k]).join('')}</span></div>
      </div>
      <p class="note">${won ? L.end.text : 'Улики запутались: слишком много ошибок. Посмотри правило и попробуй ещё раз — у тебя получится!'}<br>
        <b>${esc(me)}, без ошибок: ${total - bad} из ${total}</b></p>
      ${review ? `<div class="review"><b>Повтори эти фразы:</b><ul>${review}</ul></div>` : ''}
      <div class="exits"><a class="btn menu" href="../">☰ Меню</a>${L.practice ? '<a class="btn" href="./">Новая тренировка</a>'
        : won && next ? `<a class="btn" href="../${next.n}/">Дело №${next.n} →</a>`
        : '<button class="btn" data-act="start">Ещё раз</button>'}</div>
      ${won && next && !L.practice ? '<button class="link" data-act="start">Пройти ещё раз</button>' : ''}
    </section>`;
    if (won) sfx.fanfare(); else sfx.bad();
  }

  function onPick(w) {
    const r = rounds[task().ri];
    if (Date.now() < pauseUntil) return;
    if (w === r.ok) {
      T.done = true; T.mood = 'ok';
      sfx.good(); say(filled(r));
    } else {
      T.tried.push(w);
      T.hint = `<b>✗ ${w}</b> ${r.words[w]}.<br>${r.hint}${task().again ? '' : '<small>Этот вопрос ещё вернётся в конце урока.</small>'}`;
      T.mood = 'bad';
      pauseUntil = Date.now() + WRONG_PAUSE_MS;
      soil(true); sfx.bad();
      // redraw when the pause is over, so the dimmed buttons come back
      const asked = T;
      setTimeout(() => { if (T === asked && !T.done) { T.mood = ''; render(); } }, WRONG_PAUSE_MS + 20);
    }
    render();
  }

  function onWord(k) {
    // Chips of a repeated word look the same even when one of them ends a sentence («μου» and «μου.»),
    // so either may be tapped. The word that belongs at this place is the one that gets used.
    if (bare(T.words[k]) === bare(T.words[T.placed.length])) {
      T.placed.push(T.placed.length);
      T.done = T.placed.length === T.words.length;
      T.mood = T.done ? 'ok' : '';
      if (T.done) { sfx.good(); say(T.words.join(' ')); } else sfx.tick();
    } else { T.mood = 'bad'; T.miss++; soil(false); sfx.bad(); }
    render();
  }

  function onPair(side, k) {
    T.wrong = null;
    if (!T.sel || T.sel.side === side) { T.sel = { side, k }; sfx.click(); }
    else if (T.sel.k === k) {
      T.matched.push(k); T.sel = null;
      T.done = T.matched.length === task().pick.length;
      if (T.done) sfx.good(); else sfx.tick();
    } else { T.wrong = { [side]: k, [T.sel.side]: T.sel.k }; T.sel = null; sfx.bad(); }
    render();
  }

  // on document, not on #app: the rules dialog lives outside it and its cards speak too
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-act],[data-pick],[data-word],[data-pair],[data-say]');
    if (!el) return;
    const d = el.dataset;
    if (d.say) return say(d.say);
    if (d.pick) return onPick(d.pick);
    if (d.word) return onWord(Number(d.word));
    if (d.pair) return onPair(d.pair[0], Number(d.pair.slice(2)));
    sfx.click();
    if (d.act === 'intro') intro();
    else if (d.act === 'slide') intro(I.k + 1);
    else if (d.act === 'unslide') intro(I.k - 1);
    else if (d.act === 'flip') { intro(I.k, true); say(L.intro.cards[I.k - 1].ex); }
    else if (d.act === 'start') newRun();
    else if (d.act === 'next') {
      if (S.pos + 1 >= S.tasks.length) end();
      else if (++S.pos % CHEER_EVERY === 0 && S.tasks.length - S.pos > 2) cheer();
      else startTask();
    }
    else if (d.act === 'go') startTask();
    else if (d.act === 'rules') rules.showModal();
    else if (d.act === 'help') { T.helped = true; T.mood = ''; const r = rounds[task().ri]; T.hint = `<b>Подсказка Кота:</b> ${r.hint}<br>Вопрос: «${r.help}»<small>Ответ: «${r.ru.split('\n')[1].replace(/^— /, '')}»</small>`; render(); }
    else if (d.act === 'mute') {
      muted = !muted;
      localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
      if (muted) { playing?.pause(); window.speechSynthesis?.cancel(); }
      T.mood = '';
      render();
    }
  });

  document.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role=button]')) { e.preventDefault(); e.target.click(); }
  });

  warm(spoken(L));
  const saved = L.practice ? null : loadRun(L.id);
  if (saved?.sig === sig) { S = saved; startTask(); } else title();
}
