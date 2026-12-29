// Records every Greek phrase of the game into audio/<hash>.mp3 with Google Cloud Text-to-Speech.
// Run it after adding or changing phrases:
//
//   node tools/make-audio.mjs          records the phrases that have no file yet
//   node tools/make-audio.mjs --all    records everything again, for a change of voice
//   node tools/make-audio.mjs --all 1 2    the same for lessons 1 and 2 only, to try a voice out
//
// Environment variables:
//   GOOGLE_TTS_KEY    an API key of a Google Cloud project with the Cloud Text-to-Speech API enabled
//   GOOGLE_TTS_VOICE  optional, one of the el-GR voices from https://cloud.google.com/text-to-speech/docs/list-voices-and-types
// Files whose phrase is gone are deleted.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { LESSONS } from '../shared/lessons.js';
import { spoken, voiceFile } from '../shared/voice.js';

const { GOOGLE_TTS_KEY, GOOGLE_TTS_VOICE = 'el-GR-Chirp3-HD-Aoede' } = process.env;
if (!GOOGLE_TTS_KEY) throw new Error('Set GOOGLE_TTS_KEY, see the top of this file');

// said by the practice page's comic, whose data lives in mix/index.html
const EXTRA = ['Πάμε πάλι!', 'Ωχ!', 'Καλή επιτυχία!'];

const root = path.resolve(import.meta.dirname, '..');
const out = path.join(root, 'audio');
fs.mkdirSync(out, { recursive: true });

const only = process.argv.slice(2).filter(arg => /^\d+$/.test(arg)).map(Number);
const phrases = new Map(); // file name -> text
const chosen = new Set(); // files of the lessons named on the command line, or of everything
const add = (text, pick) => {
  const file = voiceFile(text);
  if (phrases.has(file) && phrases.get(file) !== text) throw new Error(`Hash clash: "${text}" and "${phrases.get(file)}"`);
  phrases.set(file, text);
  if (pick) chosen.add(file);
};
for (const text of EXTRA) add(text, !only.length);
for (const l of LESSONS) {
  const lesson = (await import(pathToFileURL(path.join(root, 'lessons', l.n + '.js')).href)).default;
  for (const text of spoken(lesson)) add(text, !only.length || only.includes(l.n));
}

const all = process.argv.includes('--all');
for (const file of fs.readdirSync(out)) {
  if (!phrases.has(file)) { fs.rmSync(path.join(out, file)); console.log('removed', file); }
  else if (all && chosen.has(file)) fs.rmSync(path.join(out, file));
}
const todo = [...phrases].filter(([file]) => chosen.has(file) && !fs.existsSync(path.join(out, file)));
console.log(`${phrases.size} phrases, ${todo.length} to record with ${GOOGLE_TTS_VOICE}`);

// one request at a time keeps well under the per-minute quota; a run that fails midway resumes without --all
for (const [k, [file, text]] of todo.entries()) {
  const response = await fetch('https://texttospeech.googleapis.com/v1/text:synthesize', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': GOOGLE_TTS_KEY },
    body: JSON.stringify({
      // a dash between two speakers becomes a full stop, or the two lines run together
      input: { text: text.replace(/ — /g, '. ') },
      voice: { languageCode: 'el-GR', name: GOOGLE_TTS_VOICE },
      audioConfig: { audioEncoding: 'MP3', sampleRateHertz: 24000 },
    }),
  });
  if (!response.ok) throw new Error(`"${text}": ${response.status} ${await response.text()}`);
  fs.writeFileSync(path.join(out, file), Buffer.from((await response.json()).audioContent, 'base64'));
  if ((k + 1) % 50 === 0) console.log(`${k + 1} of ${todo.length}`);
}
const bytes = fs.readdirSync(out).reduce((sum, f) => sum + fs.statSync(path.join(out, f)).size, 0);
console.log(`recorded ${todo.length}; audio/ now holds ${phrases.size} files, ${(bytes / 1048576).toFixed(1)} MB`);
