import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readHistory, recordHistory, HISTORY_KEY, HISTORY_MAX } from '../src/ui/history-store.js';
import { defaultConfig } from '../src/core/index.js';

function fakeStorage(initial = {}) {
  const data = { ...initial };
  return { data, getItem: (k) => (k in data ? data[k] : null), setItem: (k, v) => { data[k] = String(v); } };
}
const withMemory = (memory) => ({ ...defaultConfig(), memory });

function quiet(fn) {
  const warns = [];
  const warn = console.warn;
  console.warn = (...a) => warns.push(a);
  try { fn(); } finally { console.warn = warn; }
  return warns;
}

test('empty storage gives an empty history', () => {
  assert.deepEqual(readHistory(fakeStorage()), []);
});

test('records newest first with the time and config', () => {
  const s = fakeStorage();
  assert.equal(recordHistory(s, withMemory('none'), 1), true);
  assert.equal(recordHistory(s, withMemory('standard'), 2), true);
  const list = readHistory(s);
  assert.deepEqual(list.map((e) => e.at), [2, 1]);
  assert.equal(list[0].config.memory, 'standard');
});

test('skips a config identical to the newest entry, but not an older one', () => {
  const s = fakeStorage();
  recordHistory(s, withMemory('none'), 1);
  assert.equal(recordHistory(s, withMemory('none'), 2), false);
  assert.equal(readHistory(s).length, 1);
  recordHistory(s, withMemory('standard'), 3);
  assert.equal(recordHistory(s, withMemory('none'), 4), true);
  assert.equal(readHistory(s).length, 3);
});

test('keeps at most 10 entries, dropping the oldest', () => {
  const s = fakeStorage();
  for (let i = 1; i <= 14; i++) recordHistory(s, { n: i }, i);
  const list = readHistory(s);
  assert.equal(list.length, HISTORY_MAX);
  assert.equal(list[0].at, 14);
  assert.equal(list.at(-1).at, 5);
});

test('damaged storage reads as empty and is replaced on the next record', () => {
  quiet(() => {
    for (const bad of ['not json', '{"a":1}', '[1,"x",{"at":"no"},{"at":5}]']) {
      const s = fakeStorage({ [HISTORY_KEY]: bad });
      assert.deepEqual(readHistory(s), []);
      assert.equal(recordHistory(s, { n: 1 }, 1), true);
      assert.equal(readHistory(s).length, 1);
    }
  });
});

test('storage failures only warn', () => {
  const warns = quiet(() => {
    const broken = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('full'); } };
    assert.deepEqual(readHistory(broken), []);
    assert.equal(recordHistory(broken, { n: 1 }), false);
    const full = { getItem: () => null, setItem() { throw new Error('full'); } };
    assert.equal(recordHistory(full, { n: 1 }), false);
  });
  assert.ok(warns.length >= 3);
});
