// Recorded Greek phrases. The game does not rely on the device having a Greek voice: every phrase it can say
// is recorded ahead of time by tools/make-audio.mjs into audio/<hash>.mp3, and looked up here by its text.

/** The phrase a question becomes once answered. Options for a verb ending are written "-ω"; the hyphen goes away. */
export const filled = r => r.q.replace('___', r.ok.replace(/^-/, ''));

/** Every phrase a lesson can say: comic lines, card examples, the cat's questions and the witnesses' answers. */
export function spoken(lesson) {
  const rounds = lesson.scenes.flatMap(scene => scene.rounds);
  return [...new Set([
    ...lesson.comic.map(panel => panel.say),
    ...lesson.intro.cards.map(card => card.ex),
    ...rounds.flatMap(r => [filled(r), r.a]),
  ])];
}

/** File name of a phrase's recording: an FNV-1a hash of its text, so the tool and the game agree without a list. */
export function voiceFile(text) {
  let h = 0x811c9dc5;
  for (const ch of text) h = Math.imul(h ^ ch.codePointAt(0), 0x01000193) >>> 0;
  return h.toString(16).padStart(8, '0') + '.mp3';
}

export const voiceUrl = text => new URL('../audio/' + voiceFile(text), import.meta.url).href;
