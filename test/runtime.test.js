import { test } from 'node:test';
import assert from 'node:assert/strict';
import { estimateRuntime, roundRuntime, cellCapacity, modeWatts, LEVELS } from '../site/src/core/index.js';

const level = (n) => ({ type: 'level', level: n });
const single = (size, mAh) => ({ group: 'single', size, mAh });
const dualLi = (size, mAh) => ({ group: 'dual', cells: 'li-ion', size, mAh });
const dualCr = (mAh) => ({ group: 'dual', cells: 'cr123a', size: 'cr123a', mAh });

test('listed watts parse for all 32 levels and afterburning', () => {
  const watts = LEVELS.map((l) => modeWatts(level(l.level)));
  assert.equal(watts.length, 32);
  assert.equal(watts[0], 0.0015);
  assert.equal(watts[13], 0.18);
  assert.equal(watts[27], 17);
  assert.equal(watts[31], 24);
  assert.ok(watts.every((w, i) => i === 0 || w > watts[i - 1]), 'watts rise with the level');
  assert.equal(modeWatts({ type: 'afterburning' }), 30);
  assert.equal(modeWatts({ type: 'moonlight' }), null);
  assert.equal(modeWatts(null), null);
});

test('levels 1-8 (under 20 mW) are tooLow on every cell and group', () => {
  for (let n = 1; n <= 8; n++) {
    for (const opts of [single('18350'), single('21700'), dualLi('18650'), dualCr()]) {
      assert.deepEqual(estimateRuntime(level(n), opts), { reason: 'tooLow' }, `level ${n}`);
    }
  }
  assert.equal(estimateRuntime(level(9), single('18650')).reason, null, '25 mW gets a number');
});

test('blinking modes, moonlight and empty slots give no number', () => {
  for (const type of ['sos', 'strobe', 'beacon', 'signal']) {
    assert.deepEqual(estimateRuntime({ type }, single('18650')), { reason: 'blinking' });
  }
  assert.deepEqual(estimateRuntime({ type: 'moonlight' }, single('18650')), { reason: 'unknownPower' });
  assert.deepEqual(estimateRuntime(null, single('18650')), { reason: 'none' });
});

test('a range always has min below max and both positive, for all 32 levels and afterburning', () => {
  const modes = [...LEVELS.map((l) => level(l.level)), { type: 'afterburning' }];
  for (const mode of modes) {
    for (const opts of [single('18350'), single('18650'), single('21700'), dualLi('18350'), dualLi('21700'), dualCr()]) {
      const r = estimateRuntime(mode, opts);
      if (r.reason === 'tooLow' || r.reason === 'cellLimit') continue;
      assert.ok(r.minHours > 0 && r.maxHours > r.minHours, `${mode.level ?? mode.type} ${JSON.stringify(opts)}`);
    }
  }
});

test('runtime falls as the level rises and grows with capacity', () => {
  let last = Infinity;
  for (let n = 9; n <= 28; n++) { // 29+ are capped at 17 W, tested below
    const r = estimateRuntime(level(n), single('18650'));
    assert.ok(r.maxHours < last, `level ${n}`);
    last = r.maxHours;
  }
  const small = estimateRuntime(level(21), single('18350'));
  const big = estimateRuntime(level(21), single('21700'));
  assert.ok(big.minHours > small.minHours && big.maxHours > small.maxHours);
});

test('custom mAh overrides the size, and bad values are refused', () => {
  const same = estimateRuntime(level(14), single('18650'));
  const custom = estimateRuntime(level(14), single('18350', 3000));
  assert.deepEqual(custom, same);
  for (const bad of [0, -5, 99, 20001, NaN, Infinity]) {
    assert.deepEqual(estimateRuntime(level(14), single(undefined, bad)), { reason: 'badCapacity' }, String(bad));
  }
  assert.equal(estimateRuntime(level(14), single('nope')).reason, 'badCapacity');
  assert.equal(cellCapacity({ size: '21700' }), 4500);
  assert.equal(cellCapacity({ cells: 'cr123a', size: 'cr123a' }), 1500);
});

test('sample estimates: level 14 on 18650 is 1.5-3 days, level 21 about 2-4.5 h', () => {
  const l14 = estimateRuntime(level(14), single('18650'));
  assert.deepEqual(roundRuntime(l14.minHours, l14.maxHours), { unit: 'd', min: 1.5, max: 3 });
  const l21 = estimateRuntime(level(21), single('18650'));
  assert.deepEqual(roundRuntime(l21.minHours, l21.maxHours), { unit: 'h', min: 2, max: 4.5 });
  assert.equal(l21.reason, null);
});

test('the range covers the plain energy / power figure', () => {
  // 18650 = 10.8 Wh; level 21 = 3 W -> 3.6 h when nothing is lost.
  const r = estimateRuntime(level(21), single('18650'));
  assert.ok(r.minHours < 3.6 && r.maxHours > 3.6 * 0.9);
  // The +-15 % spread alone widens the range by at least 1.15 / 0.85.
  assert.ok(r.maxHours / r.minHours > 1.15 / 0.85);
});

test('heat: above 5 W the estimate is flagged heatLimited but keeps the full-power time', () => {
  assert.equal(estimateRuntime(level(22), single('18650')).reason, null, '4 W');
  const r = estimateRuntime(level(23), single('18650')); // 5.4 W
  assert.equal(r.reason, 'heatLimited');
  assert.ok(r.minHours > 0);
  assert.equal(estimateRuntime({ type: 'afterburning' }, dualLi('18650')).reason, 'heatLimited');
});

test('one cell cannot draw more than about 17 W: levels above 28 are capped', () => {
  const l28 = estimateRuntime(level(28), single('18650'));
  assert.equal(l28.capped, false);
  for (const probe of [level(29), level(32), { type: 'afterburning' }]) {
    const r = estimateRuntime(probe, single('18650'));
    assert.equal(r.capped, true);
    assert.equal(r.minHours, l28.minHours);
    assert.equal(r.maxHours, l28.maxHours);
  }
});

test('two Li-ion cells: afterburning is not capped, and the same watts last longer than one cell', () => {
  const ab = estimateRuntime({ type: 'afterburning' }, dualLi('18650'));
  assert.equal(ab.capped, false);
  assert.ok(ab.minHours > 0.4 && ab.maxHours < 0.8);
  const one = estimateRuntime(level(21), single('18650'));
  const two = estimateRuntime(level(21), dualLi('18650'));
  assert.ok(two.maxHours > one.maxHours * 1.9, 'twice the energy at the same power');
});

test('CR123A: level 25 (8.8 W) is the last one inside 1.5 A; 26 and afterburning are cellLimit', () => {
  const ok = estimateRuntime(level(25), dualCr());
  assert.equal(ok.reason, 'heatLimited');
  assert.ok(ok.maxHours < 1);
  for (const probe of [level(26), level(32), { type: 'afterburning' }]) {
    assert.deepEqual(estimateRuntime(probe, dualCr()), { reason: 'cellLimit' });
  }
  const gentle = estimateRuntime(level(18), dualCr()); // 1 W: well inside the limit
  assert.ok(gentle.maxHours > 4, 'CR123A keeps most of its capacity at low drain');
});

test('very low power is an upper bound only', () => {
  assert.equal(estimateRuntime(level(9), single('18650')).upperBound, true, '25 mW');
  assert.equal(estimateRuntime(level(12), single('18650')).upperBound, true, '80 mW');
  assert.equal(estimateRuntime(level(13), single('18650')).upperBound, false, '120 mW');
});

test('high current costs capacity: the same power on a smaller cell loses more than its size alone', () => {
  const small = estimateRuntime(level(28), single('18350'));
  const big = estimateRuntime(level(28), single('21700'));
  assert.ok(big.minHours / small.minHours > 4500 / 1100, 'worst case drops faster than capacity');
});

test('rounding: minutes, half hours, whole hours, days, widening only', () => {
  assert.deepEqual(roundRuntime(0.1, 0.24), { unit: 'min', min: 5, max: 15 });
  assert.deepEqual(roundRuntime(0.4, 0.5), { unit: 'min', min: 20, max: 30 });
  assert.deepEqual(roundRuntime(0.85, 1.45), { unit: 'min', min: 50, max: 90 });
  assert.deepEqual(roundRuntime(2.43, 4.0), { unit: 'h', min: 2, max: 4 });
  assert.deepEqual(roundRuntime(6.2, 9.1), { unit: 'h', min: 6, max: 10 });
  assert.deepEqual(roundRuntime(15.2, 24.6), { unit: 'h', min: 15, max: 25 });
  assert.deepEqual(roundRuntime(50, 80), { unit: 'd', min: 2, max: 3.5 });
  assert.deepEqual(roundRuntime(30, 60), { unit: 'h', min: 30, max: 60 }, 'middle 42 h stays in hours');
  assert.deepEqual(roundRuntime(300, 480), { unit: 'd', min: 12, max: 20 });
  assert.deepEqual(roundRuntime(3, 3.2), { unit: 'h', min: 3, max: 3.5 });
  for (const [lo, hi] of [[0.2, 0.3], [0.9, 1.1], [47, 49], [47.9, 48.1]]) {
    const r = roundRuntime(lo, hi);
    const f = r.unit === 'min' ? 1 / 60 : r.unit === 'd' ? 24 : 1;
    assert.ok(r.min * f <= lo + 1e-9 &&r.max * f >= hi - 1e-9, `${lo}-${hi}`);
    assert.ok(r.min > 0 && r.max >= r.min);
  }
});
