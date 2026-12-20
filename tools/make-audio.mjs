// Records every Greek phrase of the game into audio/<hash>.mp3. Run it after adding or changing phrases:
//
//   node tools/make-audio.mjs
//
// It needs two programs that are not part of the repository; point to them with environment variables:
//   PIPER        piper.exe from https://github.com/rhasspy/piper/releases
//   PIPER_VOICE  el_GR-joy-medium.onnx from https://huggingface.co/rhasspy/piper-voices (its .json beside it)
//   FFMPEG       ffmpeg, only needed when it is not on PATH
// Phrases that already have a file are skipped; files whose phrase is gone are deleted.
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { LESSONS } from '../shared/lessons.js';
import { spoken, voiceFile } from '../shared/voice.js';

const { PIPER, PIPER_VOICE, FFMPEG = 'ffmpeg' } = process.env;
if (!PIPER || !PIPER_VOICE) throw new Error('Set PIPER and PIPER_VOICE, see the top of this file');

// said by the practice page's comic, whose data lives in mix/index.html
const EXTRA = ['Πάμε πάλι!', 'Ωχ!', 'Καλή επιτυχία!'];

const root = path.resolve(import.meta.dirname, '..');
const out = path.join(root, 'audio');
fs.mkdirSync(out, { recursive: true });

const phrases = new Map(); // file name -> text
for (const text of [...EXTRA, ...(await Promise.all(LESSONS.map(async l =>
  spoken((await import(pathToFileURL(path.join(root, String(l.n), 'data.js')).href)).default)))).flat()]) {
  const file = voiceFile(text);
  if (phrases.has(file) && phrases.get(file) !== text) throw new Error(`Hash clash: "${text}" and "${phrases.get(file)}"`);
  phrases.set(file, text);
}

for (const file of fs.readdirSync(out)) if (!phrases.has(file)) { fs.rmSync(path.join(out, file)); console.log('removed', file); }
const todo = [...phrases].filter(([file]) => !fs.existsSync(path.join(out, file)));
console.log(`${phrases.size} phrases, ${todo.length} to record`);
if (!todo.length) process.exit(0);

// The Greek question mark is ";". The speech engine reads it as a pause, so it gets "?" to make a question sound
// like one. A dash between two speakers becomes a full stop, or the two lines run together.
const forSpeech = text => text.replace(/;/g, '?').replace(/ — /g, '. ');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'greek-audio-'));
const jobs = todo.map(([file, text]) => JSON.stringify({ text: forSpeech(text), output_file: path.join(tmp, file.replace('.mp3', '.wav')) }));
const piper = spawnSync(PIPER, ['-m', PIPER_VOICE, '--json-input', '--sentence_silence', '0.25'], { input: jobs.join('\n') + '\n', encoding: 'utf8' });
if (piper.status !== 0) throw new Error('piper failed: ' + piper.stderr.slice(-800));

for (const [file, text] of todo) {
  const wav = path.join(tmp, file.replace('.mp3', '.wav'));
  if (!fs.existsSync(wav)) throw new Error(`piper wrote nothing for "${text}"`);
  // mono, the voice's own 22 kHz, about 48 kbit/s: small, and speech stays clear
  execFileSync(FFMPEG, ['-v', 'error', '-y', '-i', wav, '-ac', '1', '-ar', '22050', '-codec:a', 'libmp3lame', '-b:a', '48k', path.join(out, file)]);
}
fs.rmSync(tmp, { recursive: true });
const bytes = fs.readdirSync(out).reduce((sum, f) => sum + fs.statSync(path.join(out, f)).size, 0);
console.log(`recorded ${todo.length}; audio/ now holds ${phrases.size} files, ${(bytes / 1048576).toFixed(1)} MB`);
