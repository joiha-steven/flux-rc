import test from 'node:test';
import assert from 'node:assert/strict';
import { layoutRounds, roundStart } from '../site/src/ui/serial-rounds.js';

// 173124 read from mid-digit: the first 4 is cut short (2 flashes of 4), then two full rounds.
const stream = [2, 4, 1, 7, 3, 1, 2, 4, 1, 7, 3, 1, 2, 4];

test('a known serial puts the first round at the serial start and the partial start in a lead row', () => {
  const { lead, rounds, length } = layoutRounds(stream, 6, '173124');
  assert.equal(length, 6);
  assert.deepEqual(lead, [2, 4]);
  assert.deepEqual(rounds, [[1, 7, 3, 1, 2, 4], [1, 7, 3, 1, 2, 4]]);
});

test('a short last round is kept', () => {
  const { rounds } = layoutRounds([...stream, 1, 7], 6, '173124');
  assert.deepEqual(rounds.at(-1), [1, 7]);
});

test('an unknown start uses the first full cycle: a cut-short first digit is the lead', () => {
  const digits = [2, 1, 2, 4, 1, 7, 3, 1, 2, 4, 1, 7, 3, 1];
  assert.equal(roundStart(digits, 6, null), 1);
  assert.deepEqual(layoutRounds(digits, 6, null).lead, [2]);
});

test('an unknown start with a whole first digit starts at digit 0', () => {
  const digits = [1, 7, 3, 1, 2, 4, 1, 7, 3, 1, 2, 4];
  const { lead, rounds } = layoutRounds(digits, 6, null);
  assert.deepEqual(lead, []);
  assert.equal(rounds.length, 2);
});

test('a serial that cannot be placed falls back to the unknown-start rule', () => {
  assert.equal(roundStart([1, 7, 3, 1, 2, 4, 1, 7, 3, 1, 2, 4], 6, '999999'), 0);
});
