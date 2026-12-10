// The serial reader page: its tap session (no DOM), the generated pages, the locale files and the links to it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import en from '../site/locales/serial/en.js';
import { LANGUAGES, serialPath } from '../site/src/ui/i18n.js';
import { renderAll, serialFile, serialUrl, loadSerialStrings } from '../scripts/build-serial.mjs';
import { ORIGIN } from '../scripts/build-pages.mjs';
import { createTapSession, readState, readText, stopOutcome } from '../site/src/core/serial-taps.js';
import { digitsFromText } from '../site/src/core/serial-read.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'site');
const read = (file) => readFileSync(join(root, file), 'utf8');

/** Tap times for `digits` (flash gap 350 ms, digit gap 1200 ms, `cycleGap` ms after the last digit of a round), starting at `from`. */
function tapsFor(digits, { from = 0, cycleGap = 1200, startAt = 0 } = {}) {
  const times = [];
  let at = from;
  digits.forEach((d, i) => {
    if (i > 0) at += i % startAt === 0 && startAt ? cycleGap : 1200;
    for (let k = 0; k < d; k++) { if (k) at += 350; times.push(at); }
  });
  return times;
}

test('a tap session reads 31125 from 2.5 rounds that start mid-digit, and says confirmed', () => {
  const session = createTapSession();
  const digits = [...'31125'.repeat(3)].map(Number).slice(1); // joins after the first flash of the 3
  const times = tapsFor(digits);
  times.forEach((at) => session.tap(at));
  const end = times.at(-1) + 3000;
  const v = session.view(end);
  assert.equal(v.result.state, 'confirmed');
  assert.deepEqual(v.result.candidates.sort(), ['11253', '12531', '25311', '31125', '53112']);
  assert.equal(v.result.serial, null, 'no cycle gap, so the start is unknown');
  assert.equal(session.view(times.at(-1) + 100).pending, 5, 'the last digit is still pending right after its last tap');
});

test('a longer pause between rounds names the serial', () => {
  const session = createTapSession();
  const times = tapsFor([...'31125'.repeat(3)].map(Number), { cycleGap: 3600, startAt: 5 });
  times.forEach((at) => session.tap(at));
  const { result } = session.view(times.at(-1) + 3000);
  assert.equal(result.state, 'confirmed');
  assert.equal(result.serial, '31125');
});

test('one cycle gap alone (a reader pause) does not name a serial', () => {
  assert.equal(readState([3, 1, 1, 2, 5, 3, 1, 1, 2, 5, 3, 1], { cycleStarts: [4] }).serial, null);
});

/** Tap `digits` with `pauses` as extra ms after the digit at that index; returns the view `silence` ms after the last tap. */
function readWithPauses(digits, pauses, silence = 8000) {
  const session = createTapSession();
  let at = 0;
  digits.forEach((d, i) => {
    for (let k = 0; k < d; k++) { session.tap(at); at += 300; }
    at += 700 + (pauses[i] ?? 0);
  });
  return session.view(at - 1000 + silence).result;
}

test('one reader pause plus the silence after tapping is not a cycle start (serial 1234, any start, any pause)', () => {
  for (let start = 0; start < 4; start++) {
    for (let pause = 2; pause < 8; pause++) {
      const digits = Array.from({ length: 13 }, (_, i) => [1, 2, 3, 4][(start + i) % 4]);
      const r = readWithPauses(digits, { [pause]: 3000 });
      assert.equal(r.state, 'confirmed', `start ${start} pause ${pause}`);
      assert.equal(r.serial, null, `start ${start} pause ${pause}`);
      assert.equal(r.candidates.length, 4);
    }
  }
});

test('31125 with one 3 s pause lists candidates; with two real cycle gaps it names 31125', () => {
  const digits = [...'31125'.repeat(3)].map(Number).slice(1);
  const one = readWithPauses(digits, { 5: 3000 });
  assert.equal(one.state, 'confirmed');
  assert.equal(one.serial, null);
  assert.equal(one.candidates.length, 5);
  // Rounds end after the digit at index 3, 8 and 13 of the stream that joined after the first 3.
  const two = readWithPauses(digits, { 3: 3000, 8: 3000, 13: 3000 });
  assert.equal(two.serial, '31125');
});

test('undo removes the last tap, delete removes the last digit or the one in progress, reset clears', () => {
  const session = createTapSession();
  const times = tapsFor([2, 3, 1, 4, 2]);
  times.forEach((at) => session.tap(at));
  const end = times.at(-1) + 3000;
  assert.deepEqual(session.view(end).digits, [2, 3, 1, 4, 2]);
  session.undo();
  assert.deepEqual(session.view(end).digits, [2, 3, 1, 4, 1]);
  session.deleteLastDigit(end);
  assert.deepEqual(session.view(end).digits, [2, 3, 1, 4]);
  session.tap(end + 1500);
  session.tap(end + 1850);
  assert.equal(session.view(end + 1900).pending, 2);
  session.deleteLastDigit(end + 1900);
  assert.equal(session.view(end + 1900).pending, 0);
  session.reset();
  assert.equal(session.view(end).taps, 0);
});

test('more than 9 taps in one digit is reported as tooMany', () => {
  const session = createTapSession();
  tapsFor([2, 3, 1, 10]).forEach((at) => session.tap(at));
  assert.equal(session.view(60000).result.state, 'tooMany');
});

test('typed text: "25311253112531", "31125 31125" and "3110"', () => {
  assert.equal(readState(digitsFromText('25311253112531').digits).state, 'confirmed');
  const spaced = readState(digitsFromText('31125 31125 31').digits);
  assert.equal(spaced.state, 'confirmed');
  assert.equal(spaced.length, 5);
  const bad = digitsFromText('3110');
  assert.deepEqual(bad, { digits: [3, 1, 1], invalid: ['0'] });
  assert.equal(readState(bad.digits).state, 'collecting');
});

test('typed text with an ignored character holds the result back', () => {
  const ok = readText('25311253112531');
  assert.equal(ok.result.state, 'confirmed');
  const held = readText('2531 0 1253112531');
  assert.deepEqual(held.invalid, ['0']);
  assert.equal(held.result, null);
  assert.equal(readText('').result.state, 'collecting');
});

test('every generated serial page is up to date (run `npm run serial`)', async () => {
  const pages = await renderAll();
  assert.equal(pages.length, LANGUAGES.length);
  for (const { file, text } of pages) {
    assert.equal(read(file), text, `${file} is out of date: run \`npm run serial\` and commit the result`);
    if (file !== 'serial/index.html') assert.ok(text.startsWith('<!-- GENERATED by scripts/build-serial.mjs'), `${file} starts with the generated-file note`);
  }
});

test('every serial page: lang, canonical itself, og:url, same hreflang set, home link, one h1, JSON-LD in its language', async () => {
  const expected = [...LANGUAGES.map((l) => [l.code, serialUrl(l)]), ['x-default', `${ORIGIN}/serial/`]];
  for (const language of LANGUAGES) {
    const file = serialFile(language);
    assert.ok(existsSync(join(root, file)), `${file} is missing: run \`npm run serial\``);
    const page = read(file);
    assert.match(page, new RegExp(`<html lang="${language.code}">`), file);
    assert.equal(page.match(/<link rel="canonical" href="([^"]+)"/)[1], serialUrl(language), `${file} canonical`);
    assert.equal(page.match(/<meta property="og:url" content="([^"]+)"/)[1], serialUrl(language), `${file} og:url`);
    assert.deepEqual([...page.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => [m[1], m[2]]), expected, `${file} hreflang`);
    const home = language.path ? `/${language.path}/` : '/';
    assert.match(page, new RegExp(`<a class="wordmark" href="${home}">`), `${file} wordmark`);
    assert.match(page, new RegExp(`<a class="g-back" href="${home}">`), `${file} programmer link`);
    assert.match(page, new RegExp(`id="btn-lang"[^>]*>${language.short}</button>`), `${file} language button`);
    assert.equal((page.match(/<h1[ >]/g) || []).length, 1, `${file} h1`);
    assert.ok(!/noindex/.test(page));
    const ld = JSON.parse(page.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    assert.equal(ld['@graph'][0].name, (await loadSerialStrings(language.code))['serial.howtoName'], file);
    if (language.path) assert.doesNotMatch(page, /Language redirect/, file);
  }
  assert.match(read('serial/index.html'), /<!-- Language redirect/);
});

test('every serial locale has exactly the keys and placeholders of en, no empty text', async () => {
  const placeholders = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join();
  for (const language of LANGUAGES) {
    const strings = await loadSerialStrings(language.code);
    assert.ok(strings, `locales/serial/${language.code}.js is missing`);
    assert.deepEqual(Object.keys(strings).sort(), Object.keys(en).sort(), language.code);
    for (const [key, value] of Object.entries(strings)) {
      assert.ok(typeof value === 'string' && value.trim(), `${language.code} ${key}`);
      assert.equal(placeholders(value), placeholders(en[key]), `${language.code} ${key}`);
    }
  }
});

test('the programmer and the guide link to the serial page in their own language', () => {
  for (const language of LANGUAGES) {
    const main = read(language.path ? `${language.path}/index.html` : 'index.html');
    assert.equal(main.match(/<a class="quick-link" id="btn-serial" href="([^"]*)"/)[1], serialPath(language.code), language.code);
    const guide = read(language.path ? `${language.path}/guide/index.html` : 'guide/index.html');
    assert.ok(guide.includes(`<a href="${serialPath(language.code)}">`), `${language.code} guide pointer`);
  }
});

test('typed groups: a whole group that is one rotation names the serial', async () => {
  const { readText } = await import('../site/src/core/serial-taps.js');
  assert.equal(readText('24 173124 173124 17').result.serial, '173124');
  assert.equal(readText('5 31125 31125 311').result.serial, '31125');
  // Two different rotations written as groups: no guess.
  assert.equal(readText('173124 241731 173124').result.serial ?? null, null);
  // No grouping: the start stays unknown.
  assert.equal(readText('2417312417312417').result.serial, null);
});

/** A session that tapped `digits` and then stopped right after the last tap (nothing settled by silence). */
function stopAfter(digits, opts) {
  const session = createTapSession();
  const times = tapsFor(digits, opts);
  times.forEach((at) => session.tap(at));
  const before = session.view(times.at(-1) + 100);
  session.stop();
  return { before, after: session.view(times.at(-1) + 100), session, times };
}

test('stop settles the digit in progress and resume keeps the same taps', () => {
  const { before, after, session, times } = stopAfter([1, 7, 3, 1, 2, 4]);
  assert.deepEqual([before.digits.length, before.pending], [5, 4]);
  assert.deepEqual([after.digits.join(''), after.pending, after.stopped], ['173124', 0, true]);
  session.resume();
  const back = session.view(times.at(-1) + 100);
  assert.deepEqual([back.digits.length, back.pending, back.stopped], [5, 4, false]);
});

test('stop after one round from the start: the digits tapped, with no repeat yet', () => {
  assert.deepEqual(stopAfter([1, 7, 3, 1, 2, 4]).after.outcome, { kind: 'raw', serial: '173124' });
});

test('stop with a repeat but under 12 digits: the rotations as "likely"', () => {
  const o = stopAfter([...'221136221'].map(Number)).after.outcome; // 9 digits: 221136 and 221
  assert.equal(o.kind, 'likely');
  assert.equal(o.length, 6);
  assert.deepEqual([...o.candidates], ['113622', '136221', '211362', '221136', '362211', '622113']);
});

test('stop at 2.5 rounds from mid-digit: confirmed', () => {
  // joined after 2 of the 3 flashes of the first 3
  const o = stopAfter([...'2' + '1125' + '31125'.repeat(2)].map(Number)).after.outcome;
  assert.equal(o.kind, 'confirmed');
  assert.deepEqual([...o.result.candidates].sort(), ['11253', '12531', '25311', '31125', '53112']);
});

test('stop outcomes for too few, too many and inconsistent digits', () => {
  assert.deepEqual(stopOutcome([1, 2], readState([1, 2])), { kind: 'notEnough' });
  assert.equal(stopOutcome([1, 2, 3], readState([1, 2, 3])).kind, 'raw');
  const long = [1, 2, 3, 4, 5, 6, 7, 8, 9, 1, 2, 3, 5];
  assert.equal(stopOutcome(long, readState(long)).kind, 'inconsistent');
  assert.equal(stopOutcome([1, 2, 3], { state: 'tooMany' }).kind, 'inconsistent');
});

test('reset also clears the stopped state', () => {
  const { session, times } = stopAfter([1, 7, 3, 1]);
  session.reset();
  assert.equal(session.view(times.at(-1)).stopped, false);
});
