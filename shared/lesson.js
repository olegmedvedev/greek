// Lesson engine: a comic detective story built from three kinds of tasks.
//   pairs - warm-up: match a Greek form with its meaning (made from the intro cards)
//   pick  - choose the word that fits the dialogue
//   build - put the words of a phrase from the scene back in order
// A wrong pick comes back at the end of the lesson, and too many mistakes leave the case unsolved.
import { art, burst, scenery } from './art.js';
import { LESSONS } from './lessons.js';
import './offline.js';
import { clearRun, current, esc, loadRun, saveRun, saveStars, stars } from './store.js';

const MUTE_KEY = 'greek-muted';
let muted = localStorage.getItem(MUTE_KEY) === '1';

let ac;
function beep(from, to, dur, delay = 0, vol = 0.15) {
  if (muted) return;
  ac ??= new AudioContext();
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + delay;
  o.type = 'triangle';
  o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g); g.connect(ac.destination);
  o.start(t); o.stop(t + dur);
}
const chord = (notes, dur, step, vol) => notes.forEach((n, i) => beep(523 * 2 ** (n / 12), 523 * 2 ** (n / 12), dur, i * step, vol));
const sfx = {
  click: () => beep(500, 700, 0.06, 0, 0.08),
  tick: () => beep(700, 900, 0.07, 0, 0.1),
  good: () => chord([0, 4, 7], 0.18, 0.08),
  bad: () => beep(300, 150, 0.2, 0, 0.1),
  fanfare: () => chord([0, 4, 7, 12], 0.25, 0.11, 0.18),
};

const greekVoice = () => window.speechSynthesis?.getVoices().some(v => v.lang.startsWith('el'));
function say(text) {
  if (muted || !greekVoice()) return; // a non-Greek voice would mangle the words, silence is better
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'el-GR'; u.rate = 0.85;
  speechSynthesis.cancel(); speechSynthesis.speak(u);
}
function watchVoices() {
  const mark = () => document.body.classList.toggle('voice', !!greekVoice());
  mark();
  window.speechSynthesis?.addEventListener('voiceschanged', mark);
}

// options for a verb ending are written "-ω"; inside the sentence the hyphen goes away
const filled = r => r.q.replace('___', r.ok.replace(/^-/, ''));
const ruLine = r => r.ru.split('\n')[0].replace(/^— /, '');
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
  const rounds = L.scenes.flatMap(scene => scene.rounds.map(r => ({ ...r, scene })));
  for (const r of rounds) {
    if (!r.q.includes('___') || r.opts.includes(r.ok) || [r.ok, ...r.opts].some(w => !L.words[w])) throw new Error('Bad round: ' + r.q);
  }
  const warmups = L.warmups ?? [L.intro.cards.map(c => [c.gr, c.ru])];
  const cardsHtml = `<div class="cards">${L.intro.cards.map(c => `<button class="card" data-say="${esc(c.ex)}">
    <b>${c.gr}</b><span>${c.ru}</span><em>${c.ex}</em><small>${c.exRu}</small></button>`).join('')}</div>`;

  const rules = document.createElement('dialog');
  rules.className = 'rules';
  rules.innerHTML = `<h2 class="comic">${L.intro.title}</h2><p class="lead">${L.intro.text}</p>${cardsHtml}
    <p class="note">${L.intro.tip}</p><form method="dialog"><button class="btn">Понятно</button></form>`;
  document.body.append(rules);

  // S is the run: it is saved with the player and survives closing the app. T is the task on screen and is not saved.
  // the signature drops a saved run if the lesson's questions have changed since
  const sig = rounds.map(r => r.ok).join('|');
  let S, T, pauseUntil = 0;
  const save = () => saveRun(L.id, S);
  const task = () => S.tasks[S.pos];

  function newRun() {
    // once the case is solved the story is known, so on a replay the questions come in a new order
    const replay = stars(L.id) > 0;
    const tasks = [];
    let ri = 0, earlier = null;
    L.scenes.forEach((scene, si) => {
      const ids = scene.rounds.map(() => ri++);
      for (const id of replay ? shuffle([...ids]) : ids) tasks.push({ type: 'pick', ri: id });
      // a phrase of 3-6 words is long enough to think about and short enough to fit on a phone
      const size = id => filled(rounds[id]).split(' ').length;
      // taken from the scene before, when there is one: recalling a phrase teaches more than copying it
      const pool = earlier ?? ids;
      const handy = pool.filter(id => size(id) >= 3 && size(id) <= 6);
      tasks.push({ type: 'build', ri: handy.length ? shuffle(handy)[0] : pool.reduce((a, b) => size(b) < size(a) ? b : a) });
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
      <div class="row"><span class="figs">${p.cast.map(c => art[c]).join('')}</span>${p.say ? `<div class="bubble" data-say="${esc(p.say)}" role="button" tabindex="0">${p.say}<small>${p.sayRu}</small></div>` : ''}</div>
    </div>`;
    app.innerHTML = `<section class="screen title story">
      <div class="kicker">${L.kicker}</div>
      <h1 class="comic">${L.title}</h1>
      <div class="strip">${L.comic.map(frame).join('')}</div>
      <button class="btn" data-act="intro">Начать</button>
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
      stage = talk(L.intro.text) + '<p class="novoice">На этом устройстве нет греческого голоса, поэтому фразы не озвучиваются.</p>';
      action = next;
    }
    else if (k === last) { stage = talk(L.intro.tip); action = `<button class="btn" data-act="start">${L.startLabel}</button>`; }
    else if (open) {
      stage = `<div class="flip back" data-act="slide" role="button" tabindex="0"><b>${c.gr}</b><strong>${c.ru}</strong><em>${c.ex}</em><small>${c.exRu}</small></div>`;
      action = next;
    } else {
      stage = `<button class="flip front" data-act="flip"><b>${c.gr}</b><span>${L.intro.ask ?? 'Что это значит?'}</span></button>`;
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
    <button class="ico" data-act="rules" aria-label="Показать правило">?</button>
    <button class="ico" data-act="mute" aria-label="${muted ? 'Включить звук' : 'Выключить звук'}">${muted ? '🔇' : '🔊'}</button>
  </div>`;
  const nextBtn = () => `<button class="btn" data-act="next">${S.pos + 1 < S.tasks.length ? 'Дальше →' : 'Готово!'}</button>`;

  function sceneHtml(r, caption, left, sayLeft) {
    const s = r.scene;
    return `<div class="scene bg-${s.bg} ${T.mood}">${scenery(s.bg)}
      <div class="caption">${caption}</div>
      <div class="talk">
        <div class="bubble left" ${sayLeft ? `data-say="${esc(sayLeft)}" role="button" tabindex="0"` : ''}>${left}</div>
        <div class="bubble right" data-say="${esc(r.a)}" role="button" tabindex="0">${r.a}</div>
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
      : `<p class="task ${T.hint ? 'hint' : ''}">${T.hint || L.task}</p>
         <div class="opts ${T.order.some(o => o.length > 8 || o.includes(' ')) ? 'long' : ''}">${T.order.map(o => `<button class="opt" data-pick="${esc(o)}" ${T.tried.includes(o) ? 'disabled' : ''}>${o}</button>`).join('')}</div>
         ${T.helped ? '' : '<button class="help" data-act="help">Что ответил свидетель?</button>'}`;
    const caption = t.again ? 'Повторение. Этот вопрос уже был — вспомни!' : r.scene.caption;
    return sceneHtml(r, caption, q, T.done && filled(r)) + `<div class="panel">${panel}</div>`;
  }

  function buildHtml(t) {
    const r = rounds[t.ri];
    const said = T.placed.map(k => T.words[k]).join(' ');
    const left = T.done ? `<span class="fill">${said}</span>` : `${said} <b class="gap">…</b>`;
    const want = T.words[T.placed.length];
    const nudge = T.miss >= 2 ? T.order.find(k => !T.placed.includes(k) && T.words[k] === want) : -1;
    const tip = T.miss >= 2 ? 'Смотри: нужное слово подсвечено.' : T.miss ? 'Не то слово. Перечитай перевод: что идёт дальше?' : '';
    const panel = T.done
      ? `<p class="ru">${r.ru}</p>${nextBtn()}`
      : `<p class="task">Собери фразу: <b>«${ruLine(r)}»</b>${tip ? `<small>${tip}</small>` : ''}</p>
         <div class="chips ${T.mood === 'bad' ? 'bad' : ''}">${T.order.map(k => `<button class="chip ${k === nudge ? 'next' : ''}" data-word="${k}" ${T.placed.includes(k) ? 'disabled' : ''}>${T.words[k].replace(/[.,;!…]+$/, '')}</button>`).join('')}</div>`;
    return sceneHtml(r, 'Кот листает блокнот. Помоги собрать фразу!', left, T.done && filled(r)) + `<div class="panel">${panel}</div>`;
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
      <div class="panel">${T.done ? `<p class="ru">Отлично! Идём дальше.</p>${nextBtn()}` : '<p class="task">Не помнишь? Нажми <b>?</b> наверху и подсмотри правило.</p>'}</div>`;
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
    clearRun(L.id);
    const total = S.tasks.filter(t => !t.again).length, bad = S.dirty.length;
    const won = bad <= 1 ? 3 : bad <= 3 ? 2 : bad <= total * 0.7 ? 1 : 0;
    if (won) saveStars(L.id, won);
    const next = LESSONS.find(l => l.n === L.id + 1);
    const review = S.missed.map(ri => `<li><b>${filled(rounds[ri])}</b><span>${ruLine(rounds[ri])}</span></li>`).join('');
    app.innerHTML = `<section class="screen title story finale">
      <div class="kicker">${L.kicker}</div>
      <h1 class="comic">${won ? L.end.title : 'Дело не раскрыто!'}</h1>
      <div class="stars">${'★'.repeat(won)}<span>${'★'.repeat(3 - won)}</span></div>
      <div class="frame final bg-${L.end.bg}" style="--delay:0s">${scenery(L.end.bg)}
        <div class="row"><span class="figs">${L.end.cast.map(k => art[k]).join('')}</span></div>
      </div>
      <p class="note">${won ? L.end.text : 'Улики запутались: слишком много ошибок. Посмотри правило и попробуй ещё раз — у тебя получится!'}<br>
        <b>${esc(me)}, без ошибок: ${total - bad} из ${total}</b></p>
      ${review ? `<div class="review"><b>Повтори эти фразы:</b><ul>${review}</ul></div>` : ''}
      ${won && next ? `<a class="btn" href="../${next.n}/">Дело №${next.n} →</a><button class="link" data-act="start">Пройти ещё раз</button>` : '<button class="btn" data-act="start">Ещё раз</button>'}
      <a class="link" href="../">Все уроки</a>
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
      T.hint = `<b>${w}</b> ${L.words[w]}. ${r.hint}${task().again ? '' : '<small>Этот вопрос ещё вернётся в конце урока.</small>'}`;
      T.mood = 'bad';
      pauseUntil = Date.now() + WRONG_PAUSE_MS;
      soil(true); sfx.bad();
    }
    render();
  }

  function onWord(k) {
    // compared by text, so a repeated word can be taken from either chip
    if (T.words[k] === T.words[T.placed.length]) {
      T.placed.push(k);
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
    else if (d.act === 'help') { T.helped = true; T.mood = ''; T.hint = `Свидетель отвечает: «${rounds[task().ri].ru.split('\n')[1].replace(/^— /, '')}»`; render(); }
    else if (d.act === 'mute') {
      muted = !muted;
      localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
      if (muted) window.speechSynthesis?.cancel();
      T.mood = '';
      render();
    }
  });

  document.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role=button]')) { e.preventDefault(); e.target.click(); }
  });

  watchVoices();
  const saved = loadRun(L.id);
  if (saved?.sig === sig) { S = saved; startTask(); } else title();
}
