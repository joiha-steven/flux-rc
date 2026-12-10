import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  encodeQr, qrToText, formatBits, versionBits, byteCapacity, alignmentPositions, EC_LEVELS, MAX_VERSION,
} from '../site/src/core/qr.js';

const dir = new URL('./fixtures/qr/', import.meta.url);
const samples = JSON.parse(readFileSync(new URL('samples.json', dir), 'utf8'));

// Fixtures were decoded by CoreImage before freezing (docs/qr.md). Never edit them to pass.
for (const s of samples) {
  test(`reproduces fixture ${s.file}`, () => {
    const qr = encodeQr(s.text, { ecLevel: s.ecLevel, mask: s.forcedMask ? s.mask : undefined });
    assert.equal(qr.version, s.version);
    assert.equal(qr.mask, s.mask);
    assert.equal(`${qrToText(qr.modules)}\n`, readFileSync(new URL(s.file, dir), 'utf8'));
  });
}

test('format bits match the standard table', () => {
  assert.equal(formatBits('L', 0), 0b111011111000100);
  assert.equal(formatBits('M', 0), 0b101010000010010);
  assert.equal(formatBits('Q', 0), 0b011010101011111);
  assert.equal(formatBits('H', 0), 0b001011010001001);
});

test('version bits match the standard table', () => {
  assert.equal(versionBits(7), 0x07c94);
  assert.equal(versionBits(8), 0x085bc);
  assert.equal(versionBits(9), 0x09a99);
  assert.equal(versionBits(10), 0x0a4d3);
});

test('byte capacities and alignment positions match the standard', () => {
  assert.deepEqual(EC_LEVELS.map((ec) => byteCapacity(1, ec)), [17, 14, 11, 7]);
  assert.deepEqual(EC_LEVELS.map((ec) => byteCapacity(4, ec)), [78, 62, 46, 34]);
  assert.deepEqual(EC_LEVELS.map((ec) => byteCapacity(10, ec)), [271, 213, 151, 119]);
  assert.deepEqual(alignmentPositions(2), [6, 18]);
  assert.deepEqual(alignmentPositions(7), [6, 22, 38]);
  assert.deepEqual(alignmentPositions(10), [6, 28, 50]);
});

function readFormat(m, copy) {
  const size = m.length;
  const cells = copy === 0
    ? [[8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8], [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]]
    : [...Array.from({ length: 8 }, (_, i) => [size - 1 - i, 8]), ...Array.from({ length: 7 }, (_, i) => [8, size - 7 + i])];
  return cells.reduce((bits, [x, y], i) => bits | ((m[y][x] ? 1 : 0) << i), 0);
}

test('finder, timing, dark module and both format copies are in place', () => {
  for (const ecLevel of EC_LEVELS) {
    for (let v = 1; v <= MAX_VERSION; v++) {
      const qr = encodeQr('x'.repeat(byteCapacity(v, ecLevel)), { ecLevel });
      const m = qr.modules;
      const n = qr.size;
      assert.equal(n, 4 * v + 17);
      assert.equal(qr.version, v);
      for (const [ox, oy] of [[0, 0], [n - 7, 0], [0, n - 7]]) {
        for (let y = 0; y < 7; y++) {
          for (let x = 0; x < 7; x++) {
            const d = Math.max(Math.abs(x - 3), Math.abs(y - 3));
            assert.equal(m[oy + y][ox + x], d !== 2, `finder v${v} at ${ox + x},${oy + y}`);
          }
        }
      }
      for (let i = 0; i < 8; i++) { // separators
        assert.equal(m[7][i] || m[i][7] || m[7][n - 1 - i] || m[i][n - 8] || m[n - 8][i] || m[n - 1 - i][7], false);
      }
      for (let i = 8; i < n - 8; i++) {
        assert.equal(m[6][i], i % 2 === 0);
        assert.equal(m[i][6], i % 2 === 0);
      }
      assert.equal(m[n - 8][8], true);
      assert.equal(readFormat(m, 0), formatBits(ecLevel, qr.mask));
      assert.equal(readFormat(m, 1), formatBits(ecLevel, qr.mask));
    }
  }
});

test('picks the smallest version and rejects bad input', () => {
  assert.equal(encodeQr('x'.repeat(14)).version, 1);
  assert.equal(encodeQr('x'.repeat(15)).version, 2);
  assert.equal(encodeQr('x'.repeat(5), { minVersion: 3 }).version, 3);
  assert.throws(() => encodeQr('x'.repeat(214)), RangeError);
  assert.throws(() => encodeQr('x', { ecLevel: 'X' }), RangeError);
  assert.throws(() => encodeQr('x', { mask: 8 }), RangeError);
});
