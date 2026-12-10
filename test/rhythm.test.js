import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rhythmSegments, rhythmColor, cycleMs, isFastFlashing, maxFlashesPerSecond, stateAt } from '../site/src/core/index.js';

const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} != ${b}`);
const signal = (color, double, onMs, offMs) => ({ type: 'signal', color, double, onMs, offMs });

test('S.O.S. is the standard 14 s pattern: S O S, 2 s between letters, 3 s at the end', () => {
  const seg = rhythmSegments({ type: 'sos' });
  near(cycleMs(seg), 14000);
  assert.deepEqual(seg.filter((s) => s.on).map((s) => Math.round(s.ms)), [333, 333, 333, 1000, 1000, 1000, 333, 333, 333]);
  assert.equal(seg.at(-1).ms, 3000);
  assert.equal(seg.filter((s) => !s.on && s.ms === 2000).length, 2);
});

test('10 Hz strobe is 64 ms on, 32 ms off', () => {
  assert.deepEqual(rhythmSegments({ type: 'strobe' }), [{ on: true, ms: 64 }, { on: false, ms: 32 }]);
  assert.equal(cycleMs(rhythmSegments({ type: 'strobe' })), 96);
});

test('red beacon is 64 + 64 + 64 + 3000 ms with the assumed gap', () => {
  const seg = rhythmSegments({ type: 'beacon' });
  assert.deepEqual(seg.map((s) => s.ms), [64, 64, 64, 3000]);
  assert.equal(cycleMs(seg), 3192);
});

test('every custom signal combination has the expected cycle length and colour', () => {
  for (const color of ['red', 'white']) {
    for (const double of [false, true]) {
      for (const onMs of [64, 250]) {
        for (const offMs of [32, 250, 1000, 3000]) {
          const mode = signal(color, double, onMs, offMs);
          const seg = rhythmSegments(mode);
          assert.equal(cycleMs(seg), double ? 3 * onMs + offMs : onMs + offMs, JSON.stringify(mode));
          assert.equal(seg.filter((s) => s.on).length, double ? 2 : 1);
          assert.equal(rhythmColor(mode), color);
          assert.ok(seg.every((s, i) => s.on === (i % 2 === 0)), 'alternates on/off');
        }
      }
    }
  }
});

test('solid modes have no rhythm', () => {
  assert.equal(rhythmSegments({ type: 'level', level: 3 }), null);
  assert.equal(rhythmSegments({ type: 'moonlight' }), null);
  assert.equal(rhythmSegments(null), null);
});

test('fast flashing: more than 3 flashes in a second', () => {
  assert.equal(isFastFlashing(rhythmSegments({ type: 'strobe' })), true);
  assert.equal(isFastFlashing(rhythmSegments(signal('white', false, 64, 32))), true);
  assert.equal(isFastFlashing(rhythmSegments(signal('red', false, 64, 250))), true); // starts at 0, 314, 628, 942
  assert.equal(isFastFlashing(rhythmSegments(signal('red', true, 64, 250))), true);
  assert.equal(isFastFlashing(rhythmSegments(signal('red', true, 64, 32))), true);
  assert.equal(isFastFlashing(rhythmSegments({ type: 'sos' })), false);
  assert.equal(isFastFlashing(rhythmSegments({ type: 'beacon' })), false);
  assert.equal(isFastFlashing(rhythmSegments(signal('red', false, 250, 250))), false);
  assert.equal(isFastFlashing(rhythmSegments(signal('red', false, 64, 1000))), false);
  assert.equal(maxFlashesPerSecond(rhythmSegments(signal('red', true, 250, 32))), 3);
});

test('stateAt follows the cycle and repeats', () => {
  const seg = rhythmSegments({ type: 'beacon' });
  assert.equal(stateAt(seg, 0), true);
  assert.equal(stateAt(seg, 64), false);
  assert.equal(stateAt(seg, 128), true);
  assert.equal(stateAt(seg, 192), false);
  assert.equal(stateAt(seg, 3191), false);
  assert.equal(stateAt(seg, 3192), true);
});
