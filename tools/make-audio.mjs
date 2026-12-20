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
// like one. A dash between two speakers becomes a full stop, or the two lines run together. It drops "…" without
// a pause and glues the words around it, so that becomes a comma.
const forSpeech = text => text.replace(/;/g, '?').replace(/ — /g, '. ').replace(/…/g, ',');

// The speech engine spells a word without a vowel, and a lone letter, by letter names ("sigma sigma sigma").
// Such a sound at the start of a phrase is recorded apart, from the phonemes given here, and joined to the rest.
const SOUNDS = { 'Σσς': 'ssss', 'Μμμ': 'mmmm', 'Βζζζ': 'vzzzz', 'Α': 'ˈa' };
const split = text => {
  const [, word, mark, rest] = text.match(/^(\S+?)([!,…])\s*(.*)$/) ?? [];
  return SOUNDS[word] ? { sound: SOUNDS[word] + mark.replace('…', ','), rest } : { rest: text };
};
for (const text of phrases.values()) {
  const unreadable = split(text).rest.split(/[^\p{L}]+/u).find(w => w && !/[αεηιουωάέήίόύώϊϋΐΰ]/i.test(w));
  if (unreadable) throw new Error(`"${unreadable}" in "${text}" would be spelled out; put it first in the phrase and add it to SOUNDS`);
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'greek-audio-'));
let wavs = 0;
/** Records each text into a wav of its own; returns the files and what the engine printed. */
function record(texts, ...more) {
  const files = texts.map(() => path.join(tmp, `${wavs++}.wav`));
  if (!texts.length) return { files, log: '' };
  const input = texts.map((text, k) => JSON.stringify({ text, output_file: files[k] })).join('\n') + '\n';
  const piper = spawnSync(PIPER, ['-m', PIPER_VOICE, '--json-input', '--sentence_silence', '0.25', ...more], { input, encoding: 'utf8' });
  if (piper.status !== 0) throw new Error('piper failed: ' + piper.stderr.slice(-800));
  for (const [k, file] of files.entries()) if (!fs.existsSync(file)) throw new Error(`piper wrote nothing for "${texts[k]}"`);
  return { files, log: piper.stderr };
}
// the same voice, told to take its input as phonemes
const asPhonemes = path.join(tmp, 'phonemes.json');
fs.writeFileSync(asPhonemes, JSON.stringify({ ...JSON.parse(fs.readFileSync(PIPER_VOICE + '.json', 'utf8')), phoneme_type: 'text' }));

// The voice slurs "z" between vowels in about half of its takes, at random: "παίζω" comes out as "παίω".
// A phrase with ζ is therefore recorded sentence by sentence from phonemes, with the z doubled, several times over,
// and the take with the most hissing sounds in it is kept. The soft γ of "εγώ" gets lost the same way; it is
// doubled too, but it does not hiss, so there is nothing to choose its takes by.
const TAKES = 5;
/** How clearly the consonants came out: the number of bursts of hiss, then their total length. */
function crispness(wav) {
  const data = fs.readFileSync(wav), frame = 331; // 15 ms at 22 kHz
  const at = i => data.readInt16LE(44 + i * 2);
  let bursts = 0, hissing = 0, run = 0;
  for (let start = 2; start + frame <= (data.length - 44) / 2; start += frame) {
    let all = 0, high = 0;
    for (let i = start; i < start + frame; i++) { all += at(i) ** 2; high += (at(i) - 2 * at(i - 1) + at(i - 2)) ** 2; }
    const hiss = all / frame > 250 ** 2 && high / all > 0.25;
    run = hiss ? run + 1 : 0;
    if (run === 2) bursts++;
    if (hiss) hissing++;
  }
  return bursts * 1000 + hissing;
}

const parts = todo.map(([file, text]) => ({ file, text, ...split(text) }));
const plain = parts.filter(p => p.rest && !/[ζγ]/i.test(p.rest)), slurred = parts.filter(p => /[ζγ]/i.test(p.rest));
for (const [k, wav] of record(plain.map(p => forSpeech(p.rest))).files.entries()) plain[k].wavs = [wav];
// the debug log is the only place the engine shows the phonemes it made of a text, one line per sentence
const sentences = record(slurred.map(p => forSpeech(p.rest)), '--debug').log.split('Phonemizing text: ').slice(1)
  .map(entry => [...entry.matchAll(/to ids: (.*)/g)].map(m => m[1].trim().replace(/z(?=[ˈˌ]?[aeiou])/g, 'zz').replace(/(?<=[aeiou])ɣ(?=[ˈˌ]?[aou])/g, 'ɣɣ')));
if (sentences.length !== slurred.length) throw new Error('could not read the phonemes from the piper log');
const takes = sentences.map(list => list.map(sentence => Array(sentence.includes('z') ? TAKES : 1).fill(sentence)));
const taken = record(takes.flat(2), '-c', asPhonemes).files;
for (const [k, p] of slurred.entries()) {
  p.wavs = takes[k].map(same => taken.splice(0, same.length).map(wav => [crispness(wav), wav]).sort((x, y) => y[0] - x[0]))
    .map(ranked => (ranked.length > 1 && console.log(p.text, '| takes', ranked.map(r => r[0]).join(' ')), ranked[0][1]));
}
const sounds = parts.filter(p => p.sound);
for (const [k, wav] of record(sounds.map(p => p.sound), '-c', asPhonemes).files.entries()) sounds[k].wavs = [wav, ...(sounds[k].wavs ?? [])];

for (const p of parts) {
  // mono, the voice's own 22 kHz, about 48 kbit/s: small, and speech stays clear
  execFileSync(FFMPEG, ['-v', 'error', '-y', ...p.wavs.flatMap(wav => ['-i', wav]), '-filter_complex', `concat=n=${p.wavs.length}:v=0:a=1`,
    '-ac', '1', '-ar', '22050', '-codec:a', 'libmp3lame', '-b:a', '48k', path.join(out, p.file)]);
}
fs.rmSync(tmp, { recursive: true });
const bytes = fs.readdirSync(out).reduce((sum, f) => sum + fs.statSync(path.join(out, f)).size, 0);
console.log(`recorded ${todo.length}; audio/ now holds ${phrases.size} files, ${(bytes / 1048576).toFixed(1)} MB`);
