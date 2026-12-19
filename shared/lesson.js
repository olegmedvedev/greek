// Lesson engine: a comic detective story where every round is "pick the word that fits the dialogue".
import { art, burst } from './art.js';
import { current, esc, saveStars } from './store.js';

let ac;
function beep(from, to, dur, delay = 0, vol = 0.15) {
  ac ??= new AudioContext();
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + delay;
  o.type = 'triangle';
  o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g); g.connect(ac.destination);
  o.start(t); o.stop(t + dur);
}
const sfx = {
  click: () => beep(500, 700, 0.06, 0, 0.08),
  good: () => [0, 4, 7].forEach((n, i) => beep(523 * 2 ** (n / 12), 523 * 2 ** (n / 12), 0.18, i * 0.08)),
  bad: () => beep(300, 150, 0.2, 0, 0.1),
  fanfare: () => [0, 4, 7, 12].forEach((n, i) => beep(523 * 2 ** (n / 12), 523 * 2 ** (n / 12), 0.25, i * 0.11, 0.18)),
};

const greekVoice = () => window.speechSynthesis?.getVoices().some(v => v.lang.startsWith('el'));
function say(text) {
  if (!greekVoice()) return; // a non-Greek voice would mangle the words, silence is better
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
const CHEERS = ['Μπράβο!', 'Σωστά!', 'Τέλεια!'];

const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export function runLesson(L) {
  // progress is saved per player, so one has to be picked on the home page first
  if (!current()) { location.replace('../'); return; }
  const app = document.getElementById('app');
  const rounds = L.scenes.flatMap(scene => scene.rounds.map(r => ({ ...r, scene })));
  for (const r of rounds) {
    if (!r.q.includes('___') || r.opts.includes(r.ok) || [r.ok, ...r.opts].some(w => !L.words[w])) throw new Error('Bad round: ' + r.q);
  }
  let i, firstTry, tried, solved, order, hint;

  function startRound(n) {
    i = n; tried = new Set(); solved = false; hint = '';
    order = shuffle([rounds[i].ok, ...rounds[i].opts]);
    play(true);
  }

  function title() {
    app.innerHTML = `<section class="screen title bg-village">
      <div class="kicker">${L.kicker}</div>
      <h1 class="comic">${L.title}</h1>
      <div class="hero">${art.cat}</div>
      <p class="note">${L.teaser}</p>
      <button class="btn" data-act="intro">Начать</button>
    </section>`;
  }

  function intro() {
    app.innerHTML = `<section class="screen intro">
      <h2 class="comic">${L.intro.title}</h2>
      <p class="lead">${L.intro.text}</p>
      <div class="cards">${L.intro.cards.map(c => `<button class="card" data-say="${c.ex}">
        <b>${c.gr}</b><span>${c.ru}</span><em>${c.ex}</em><small>${c.exRu}</small></button>`).join('')}</div>
      <p class="note">${L.intro.tip}</p>
      <button class="btn" data-act="start">${L.startLabel}</button>
    </section>`;
  }

  function play(fresh) {
    const r = rounds[i], s = r.scene;
    const q = r.q.replace('___', solved ? `<b class="fill">${r.ok.replace(/^-/, '')}</b>` : '<b class="gap">?</b>');
    const dots = rounds.map((_, k) => `<i class="${k < i || (k === i && solved) ? 'done' : k === i ? 'cur' : ''}"></i>`).join('');
    const panel = solved
      ? `<p class="ru">${r.ru}</p><button class="btn" data-act="next">${i + 1 < rounds.length ? 'Дальше →' : L.end.title}</button>`
      : `<p class="task ${hint ? 'hint' : ''}">${hint || L.task}</p>
         <div class="opts ${order.some(o => o.length > 8) ? 'long' : ''}">${order.map(o => `<button class="opt" data-pick="${o}" ${tried.has(o) ? 'disabled' : ''}>${o}</button>`).join('')}</div>`;
    app.innerHTML = `<section class="screen play">
      <div class="progress">${dots}</div>
      <div class="scene bg-${s.bg} ${fresh ? 'fresh' : ''}">
        <div class="caption">${s.caption}</div>
        <div class="talk">
          <div class="bubble left" ${solved ? `data-say="${filled(r)}"` : ''}>${q}</div>
          <div class="bubble right" data-say="${r.a}">${r.a}</div>
        </div>
        <div class="cast">
          <div class="char">${art.cat}</div>
          <div class="char">${art[s.who]}<span class="name">${s.name}</span></div>
        </div>
        ${solved ? `<div class="burst">${burst(CHEERS[i % CHEERS.length])}</div>` : ''}
      </div>
      <div class="panel">${panel}</div>
    </section>`;
  }

  function end() {
    const stars = firstTry >= rounds.length - 1 ? 3 : firstTry >= rounds.length * 0.65 ? 2 : 1;
    saveStars(L.id, stars);
    app.innerHTML = `<section class="screen title bg-${L.end.bg}">
      <div class="kicker">${L.kicker}</div>
      <h1 class="comic">${L.end.title}</h1>
      <div class="stars">${'★'.repeat(stars)}<span>${'★'.repeat(3 - stars)}</span></div>
      <div class="hero pair">${L.end.cast.map(k => art[k]).join('')}</div>
      <p class="note">${L.end.text}<br><b>${esc(current())}, с первой попытки: ${firstTry} из ${rounds.length}</b></p>
      <button class="btn" data-act="start">Ещё раз</button>
      <a class="link" href="../">Все уроки</a>
    </section>`;
    sfx.fanfare();
  }

  app.addEventListener('click', e => {
    const el = e.target.closest('[data-act],[data-pick],[data-say]');
    if (!el) return;
    if (el.dataset.say) return say(el.dataset.say);
    if (el.dataset.pick) {
      const r = rounds[i], w = el.dataset.pick;
      if (w === r.ok) {
        solved = true;
        if (!tried.size) firstTry++;
        sfx.good(); say(filled(r));
      } else {
        tried.add(w);
        hint = `<b>${w}</b> ${L.words[w]}. ${r.hint}`;
        sfx.bad();
      }
      return play(false);
    }
    sfx.click();
    const act = el.dataset.act;
    if (act === 'intro') intro();
    else if (act === 'start') { firstTry = 0; startRound(0); }
    else if (act === 'next') i + 1 < rounds.length ? startRound(i + 1) : end();
  });

  watchVoices();
  title();
}
