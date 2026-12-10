import { test } from 'node:test';
import assert from 'node:assert/strict';
import { digitsFromTaps, digitsFromText, findSerial, lookupUrl } from '../site/src/core/serial-read.js';

function prng(seed) { // mulberry32
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const between = (rng, lo, hi) => lo + rng() * (hi - lo);

/**
 * Simulated tapping. The reader joins at a random tap of a random digit (maybe mid-digit: the first run may be too small), then `cycles` x length complete digits follow, then one
 * tap of the next digit to close the last one. Digit gaps are at least `ratio` x the flash gap: 2.5, or 3.5 in the error tests because an extra tap also shortens the next gap.
 */
function simulate(rng, serial, { cycles = 2, cycleGap = rng() < 0.5, error = null, jitter = 0.25, startsAtDigit = false, ratio = 2.5 } = {}) {
  const ds = [...serial].map(Number);
  const len = ds.length;
  const flash = between(rng, 250, 600);
  const digit = between(rng, Math.max(900, ratio * flash), 2500);
  const mul = cycleGap ? between(rng, 2, 4) : 1;
  const jit = (x) => x * (1 + (rng() * 2 - 1) * jitter);
  const s0 = Math.floor(rng() * len);
  const lead = startsAtDigit ? ds[s0] : 1 + Math.floor(rng() * ds[s0]);
  const runs = [{ n: lead, after: s0 }];
  const count = Math.floor(cycles * len);
  for (let k = 1; k <= count; k++) runs.push({ n: ds[(s0 + k) % len], after: (s0 + k) % len });
  runs.push({ n: 1, after: -1 });
  const times = [];
  const runStart = []; // index of each run's first tap
  let at = 0;
  runs.forEach((run, r) => {
    if (r > 0) at += jit(runs[r - 1].after === len - 1 ? digit * mul : digit);
    runStart.push(times.length);
    for (let k = 0; k < run.n; k++) { if (k) at += jit(flash); times.push(at); }
  });
  const expected = runs.slice(0, -1).map((r) => r.n); // the first run may be a partial digit
  if (error) { // only inside the complete digits, on a run of 2+ taps
    const r = 1 + Math.floor(rng() * count);
    const pick = [...Array(count).keys()].map((k) => k + 1).filter((k) => runs[k].n >= 2);
    const run = pick[Math.floor(rng() * pick.length)] ?? r;
    const lastTap = runStart[run + 1] - 1;
    if (error === 'missed') times.splice(lastTap, 1);
    else times.splice(lastTap + 1, 0, times[lastTap] + 0.5 * flash);
  }
  return { times, expected, flash, digit, mul };
}

const rotations = (s) => [...new Set([...s].map((_, r) => s.slice(r) + s.slice(0, r)))].sort();
const SERIALS = ['31125', '173124', '221136'];

test('learns flash and digit gaps from the taps alone', () => {
  const rng = prng(1);
  for (const serial of SERIALS) {
    for (let k = 0; k < 20; k++) {
      const sim = simulate(rng, serial, { cycles: 2.5 });
      const out = digitsFromTaps(sim.times);
      assert.deepEqual(out.digits, sim.expected, `${serial} #${k}`);
      assert.equal(out.pending, 1);
      assert.equal(out.error, undefined);
    }
  }
});

test('repeated digits split correctly and startsAtDigit keeps the first run', () => {
  const rng = prng(2);
  for (let k = 0; k < 20; k++) {
    const sim = simulate(rng, '11225', { cycles: 2, startsAtDigit: true });
    assert.deepEqual(digitsFromTaps(sim.times).digits, sim.expected);
  }
  const t = [0, 400, 1800, 2200, 3600, 4000, 5400, 5800, 7200]; // 2,2,2,2 with a one-tap tail
  assert.deepEqual(digitsFromTaps(t).digits, [2, 2, 2, 2]);
});

test('works after 2-3 completed digits', () => {
  // digits 1, 7, 3 then the first tap of the next one: flash 300 ms, digit gap 1200 ms
  const taps = [];
  let at = -1200;
  for (const n of [1, 7, 3]) {
    at += 1200;
    taps.push(at);
    for (let k = 1; k < n; k++) { at += 300; taps.push(at); }
  }
  at += 1200;
  taps.push(at);
  assert.deepEqual(digitsFromTaps(taps).digits, [1, 7, 3]);
});

test('single flashes only: every gap is a digit gap', () => {
  const out = digitsFromTaps([0, 1300, 2500, 3900]);
  assert.deepEqual(out.digits, [1, 1, 1]);
  assert.equal(out.pending, 1);
  assert.deepEqual(new Set(out.gaps.map((g) => g.kind)), new Set(['digit']));
  assert.deepEqual(digitsFromTaps([0, 300, 600, 900]).digits, []); // one run of 4
});

test('too few taps', () => {
  assert.deepEqual(digitsFromTaps([]).digits, []);
  assert.equal(digitsFromTaps([]).pending, 0);
  const one = digitsFromTaps([500], 9999);
  assert.deepEqual([one.digits, one.pending], [[], 1]);
});

test('a run over 9 taps is an error', () => {
  const taps = [...Array(12).keys()].map((k) => k * 300);
  taps.push(taps.at(-1) + 1500, taps.at(-1) + 1800);
  const out = digitsFromTaps(taps);
  assert.equal(out.error, 'tooMany');
  assert.equal(out.digits[0], 12);
});

test('nowMs settles the last digit after a clear pause, not before', () => {
  const taps = [0, 1200, 1500, 1800, 3000, 3300]; // 1, 3, then 2 pending
  assert.deepEqual(digitsFromTaps(taps, 3400).digits, [1, 3]);
  const done = digitsFromTaps(taps, 3300 + 1300);
  assert.deepEqual([done.digits, done.pending], [[1, 3, 2], 0]);
  assert.equal(digitsFromTaps([0, 300, 600], 900).pending, 3); // only flash gaps seen: short silence waits
  assert.equal(digitsFromTaps([0, 300, 600], 600 + 1500).pending, 0);
});

test('learns a longer cycle gap and reports where cycles start', () => {
  const rng = prng(3);
  let found = 0;
  for (let k = 0; k < 30; k++) {
    const sim = simulate(rng, '173124', { cycles: 3, cycleGap: true });
    const out = digitsFromTaps(sim.times);
    assert.deepEqual(out.digits, sim.expected);
    const spacing = out.cycleStarts.slice(1).map((x, i) => x - out.cycleStarts[i]);
    assert.ok(spacing.every((x) => x === 6), `spacing ${spacing}`);
    if (out.cycleStarts.length) found++;
  }
  assert.ok(found >= 20, `cycle gap seen in ${found}/30`);
});

test('digitsFromText keeps 1-9 and reports the rest', () => {
  assert.deepEqual(digitsFromText('253-11 25\n311'), { digits: [2, 5, 3, 1, 1, 2, 5, 3, 1, 1], invalid: [] });
  assert.deepEqual(digitsFromText('12 0 a3 0 b'), { digits: [1, 2, 3], invalid: ['0', 'a', 'b'] });
  assert.deepEqual(digitsFromText(''), { digits: [], invalid: [] });
});

const d = (s) => [...s].map(Number);

test('findSerial: collecting, likely, confirmed, mismatch', () => {
  assert.equal(findSerial([]).state, 'collecting');
  assert.equal(findSerial(d('3112')).state, 'collecting');
  assert.equal(findSerial(d('1111111111')).state, 'collecting'); // one digit repeated is never a serial
  assert.equal(findSerial(d('2531125')).state, 'collecting'); // only "25" came back: not a repeat yet
  const early = findSerial(d('25311253'));
  assert.deepEqual([early.state, early.length, early.more], ['likely', 5, 4]);
  assert.deepEqual(early.candidates, rotations('31125'));
  const eleven = findSerial(d('25311253112')); // 11 digits: too early to confirm
  assert.deepEqual([eleven.state, eleven.length, eleven.more], ['likely', 5, 1]);
  const ok = findSerial(d('253112531125'));
  assert.equal(ok.state, 'confirmed');
  assert.equal(ok.serial, null);
  assert.equal(ok.cycles, 2);
  assert.deepEqual(ok.candidates, rotations('31125'));
  assert.equal(findSerial(d('2531125412')).state, 'mismatch');
  assert.equal(findSerial([1, 2, 10]).state, 'mismatch');
});

test('findSerial: shortest period wins and cycleStarts pick the serial', () => {
  const r = findSerial(d('1731241731241'), { cycleStarts: [0, 6, 12] });
  assert.deepEqual([r.state, r.serial, r.length], ['confirmed', '173124', 6]);
  assert.equal(r.candidates[0], '173124');
  assert.equal(r.candidates.length, 6);
  assert.equal(findSerial(d('4173124173124'), { cycleStarts: [1, 7] }).serial, '173124');
  assert.equal(findSerial(d('4173124173124'), { cycleStarts: [1, 2] }).serial, null); // starts disagree
  assert.equal(findSerial(d('121212121212')).candidates.length, 2); // 1212 has two distinct rotations
});

test('findSerial: with 3+ cycles a majority vote survives one wrong digit', () => {
  const noisy = d('311253112531225'); // 3 cycles, one 5 read as 2
  const r = findSerial(noisy, { cycleStarts: [0, 5, 10] });
  assert.deepEqual([r.state, r.serial, r.cycles], ['confirmed', '31125', 3]);
  assert.notEqual(findSerial(d('3112531225311')).state, 'confirmed'); // 2.6 cycles: too few to vote
});

test('a serial that repeats inside itself is not confirmed before 12 digits, and never as a short form', () => {
  for (const serial of ['12312345', '1212', '11211', ...SERIALS]) {
    for (let start = 0; start < serial.length; start++) {
      const stream = d(serial.repeat(4).slice(start, start + 20));
      for (let n = 1; n < 12; n++) assert.notEqual(findSerial(stream.slice(0, n)).state, 'confirmed', `${serial} +${start} n=${n}`);
      for (let n = 12; n <= 20; n++) { // never a wrong short form, whatever the length read so far
        const r = findSerial(stream.slice(0, n));
        if (r.state === 'confirmed') assert.deepEqual([...r.candidates].sort(), rotations(serial), `${serial} +${start} n=${n}`);
      }
      for (const n of [16, 20]) {
        const r = findSerial(stream.slice(0, n));
        assert.equal(r.state, 'confirmed', `${serial} +${start} n=${n}`);
        assert.deepEqual([...r.candidates].sort(), rotations(serial), `${serial} +${start} n=${n}`);
      }
    }
  }
});

test('lookupUrl encodes the serial', () => {
  assert.equal(lookupUrl('173124'), 'https://lux-rc.com/content/serials/check?sn=173124');
  assert.equal(lookupUrl('a b&c'), 'https://lux-rc.com/content/serials/check?sn=a%20b%26c');
});

test('simulated taps give the right serial for real serials', () => {
  const rng = prng(4);
  for (const serial of SERIALS) {
    for (const cycles of [2.5, 3]) { // 2.5 rounds of 5 digits is the 12 digits needed to confirm
      for (const cycleGap of [false, true]) {
        for (let k = 0; k < 10; k++) {
          const sim = simulate(rng, serial, { cycles, cycleGap });
          const out = digitsFromTaps(sim.times);
          const r = findSerial(out.digits, { cycleStarts: out.cycleStarts });
          const tag = `${serial} c=${cycles} gap=${cycleGap} #${k}`;
          assert.equal(r.state, 'confirmed', tag);
          assert.deepEqual([...r.candidates].sort(), rotations(serial), tag);
          assert.ok(r.serial === null || r.serial === serial, `${tag} serial ${r.serial}`);
        }
      }
    }
  }
});

test('one missed or extra tap: mismatch at 2 cycles, confirmed again at 3', () => {
  const rng = prng(5);
  for (const serial of SERIALS) {
    for (const error of ['missed', 'extra']) {
      for (let k = 0; k < 10; k++) {
        const tag = `${serial} ${error} #${k}`;
        const two = digitsFromTaps(simulate(rng, serial, { cycles: 2, error, ratio: 3.5 }).times);
        // A wrong first digit that is too small looks like a partial first digit and is mended: 'likely' with the right rotations is fine.
        const r2 = findSerial(two.digits, { cycleStarts: two.cycleStarts });
        assert.ok(r2.state === 'mismatch' || (r2.state === 'likely' && r2.length === serial.length && r2.candidates.join() === rotations(serial).join()), `${tag} ${two.digits} ${r2.state}`);
        const sim3 = simulate(rng, serial, { cycles: 3, error, ratio: 3.5 });
        const three = digitsFromTaps(sim3.times);
        const r = findSerial(three.digits, { cycleStarts: three.cycleStarts });
        assert.equal(r.state, 'confirmed', tag);
        assert.deepEqual([...r.candidates].sort(), rotations(serial), tag);
      }
    }
  }
});

test('random serials of 3-8 digits: success rate is at least 99 %', () => {
  const rng = prng(6);
  let total = 0;
  let good = 0;
  let wrongSerial = 0;
  const failures = [];
  while (total < 500) {
    const len = 3 + Math.floor(rng() * 6);
    const serial = Array.from({ length: len }, () => 1 + Math.floor(rng() * 9)).join('');
    const internal = [...Array(len).keys()].slice(MIN_PERIOD).some((p) => len % p === 0 && [...serial].every((c, i) => c === serial[(i + p) % len]));
    if (internal || new Set(serial).size < 2) continue; // 123123 reads as 123: unresolvable by design
    total++;
    const cycles = Math.max([2, 2.5, 3][Math.floor(rng() * 3)], Math.ceil(12 / len)); // at least 12 digits to confirm
    const sim = simulate(rng, serial, { cycles });
    const out = digitsFromTaps(sim.times);
    const r = findSerial(out.digits, { cycleStarts: out.cycleStarts });
    const okSet = r.state === 'confirmed' && [...r.candidates].sort().join() === rotations(serial).join();
    if (okSet && r.serial !== null && r.serial !== serial) wrongSerial++;
    if (okSet) good++; else failures.push(`${serial} c=${cycles} ${r.state}`);
  }
  console.log(`serial-read: ${good}/${total} correct, ${wrongSerial} wrong serial from cycle gaps`);
  assert.ok(good / total >= 0.99, `${good}/${total}: ${failures.slice(0, 5)}`);
  assert.equal(wrongSerial, 0);
});

const MIN_PERIOD = 3;

test('one round tapped from the start of the serial is kept as the digits tapped', () => {
  let at = 0;
  const times = [];
  for (const n of [1, 7, 3, 1, 2, 4]) { for (let k = 0; k < n; k++) { times.push(at); at += 300; } at += 900; }
  const out = digitsFromTaps(times, undefined, { settle: true });
  assert.deepEqual(out.digits, [1, 7, 3, 1, 2, 4]);
  assert.equal(findSerial(out.digits).state, 'collecting');
});

test('a too-small first digit (joined mid-digit) is mended when the stream repeats', () => {
  // true 31125; first run 2 of the 3 flashes
  assert.equal(findSerial(d('21125311253')).state, 'likely');
  const ok = findSerial(d('211253112531125'));
  assert.equal(ok.state, 'confirmed');
  assert.deepEqual(ok.candidates, rotations('31125'));
  // a first digit that is too large cannot be a partial digit: no repeat
  assert.notEqual(findSerial(d('411253112531')).state, 'confirmed');
  // only the first digit may differ
  assert.notEqual(findSerial(d('212253112531')).state, 'confirmed');
});

test('digitsFromTaps settle: pending digit counts as done', () => {
  const out = digitsFromTaps([0, 300, 1500, 1800, 2100], undefined, { settle: true });
  assert.deepEqual(out.digits, [2, 3]);
  assert.equal(out.pending, 0);
  assert.equal(digitsFromTaps([0, 300, 1500, 1800, 2100]).pending, 3);
});

test('two recurring digits are not a repeat: 123412 is read as six digits', () => {
  assert.equal(findSerial([1, 2, 3, 4, 1, 2]).state, 'collecting');
  assert.equal(findSerial([1, 7, 3, 1, 2, 4, 1, 7]).state, 'collecting');
  // Three digits back is enough to call it likely.
  const r = findSerial([1, 2, 3, 4, 1, 2, 3]);
  assert.equal(r.state, 'likely');
  assert.equal(r.length, 4);
});
