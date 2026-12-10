// QR code encoder (ISO/IEC 18004): byte mode, versions 1-10, EC levels L/M/Q/H, all eight masks
// chosen by the standard penalty rules. Returns a boolean matrix (true = dark); no rendering.
// Verified against an independent decoder: docs/qr.md.

export const EC_LEVELS = ['L', 'M', 'Q', 'H'];
export const MAX_VERSION = 10;
const FORMAT_EC = { L: 1, M: 0, Q: 3, H: 2 };

// Per version 1-10: EC codewords per block and number of blocks, per level (L, M, Q, H).
const EC_PER_BLOCK = {
  L: [7, 10, 15, 20, 26, 18, 20, 24, 30, 18],
  M: [10, 16, 26, 18, 24, 16, 18, 22, 22, 26],
  Q: [13, 22, 18, 26, 18, 24, 18, 22, 20, 24],
  H: [17, 28, 22, 16, 22, 28, 26, 26, 24, 28],
};
const BLOCKS = {
  L: [1, 1, 1, 1, 1, 2, 2, 2, 2, 4],
  M: [1, 1, 1, 2, 2, 4, 4, 4, 5, 5],
  Q: [1, 1, 2, 2, 4, 4, 6, 6, 8, 8],
  H: [1, 1, 2, 4, 4, 4, 5, 6, 8, 8],
};

/** Modules left for data and EC after all function patterns. */
export function rawDataModules(version) {
  let n = (16 * version + 128) * version + 64;
  if (version >= 2) {
    const align = Math.floor(version / 7) + 2;
    n -= (25 * align - 10) * align - 55;
    if (version >= 7) n -= 36;
  }
  return n;
}

/** Data codewords (bytes) a version and level can hold. */
export function dataCodewords(version, ecLevel) {
  const i = version - 1;
  return Math.floor(rawDataModules(version) / 8) - EC_PER_BLOCK[ecLevel][i] * BLOCKS[ecLevel][i];
}

/** Largest byte-mode payload for a version and level. */
export function byteCapacity(version, ecLevel) {
  const headerBits = 4 + (version <= 9 ? 8 : 16);
  return Math.floor((dataCodewords(version, ecLevel) * 8 - headerBits) / 8);
}

/** Row/column centres of the alignment patterns. */
export function alignmentPositions(version) {
  if (version === 1) return [];
  const count = Math.floor(version / 7) + 2;
  const step = Math.ceil((version * 4 + 4) / (count * 2 - 2)) * 2;
  const out = [6];
  for (let pos = version * 4 + 10; out.length < count; pos -= step) out.splice(1, 0, pos);
  return out;
}

/** The 15 format bits (EC level and mask, BCH-coded and masked with 0x5412). */
export function formatBits(ecLevel, mask) {
  const data = (FORMAT_EC[ecLevel] << 3) | mask;
  let rem = data;
  for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
  return ((data << 10) | rem) ^ 0x5412;
}

/** The 18 version bits (versions 7 and up). */
export function versionBits(version) {
  let rem = version;
  for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
  return (version << 12) | rem;
}

// --- Reed-Solomon over GF(256), polynomial 0x11D ---

function gfMultiply(x, y) {
  let z = 0;
  for (let i = 7; i >= 0; i--) {
    z = (z << 1) ^ ((z >>> 7) * 0x11d);
    z ^= ((y >>> i) & 1) * x;
  }
  return z & 0xff;
}

function rsDivisor(degree) {
  const result = new Array(degree).fill(0);
  result[degree - 1] = 1;
  let root = 1;
  for (let i = 0; i < degree; i++) {
    for (let j = 0; j < result.length; j++) {
      result[j] = gfMultiply(result[j], root);
      if (j + 1 < result.length) result[j] ^= result[j + 1];
    }
    root = gfMultiply(root, 0x02);
  }
  return result;
}

function rsRemainder(data, divisor) {
  const result = divisor.map(() => 0);
  for (const b of data) {
    const factor = b ^ result.shift();
    result.push(0);
    divisor.forEach((coef, i) => { result[i] ^= gfMultiply(coef, factor); });
  }
  return result;
}

// --- Data codewords ---

function dataBytes(bytes, version, ecLevel) {
  const bits = [];
  const put = (value, count) => { for (let i = count - 1; i >= 0; i--) bits.push((value >>> i) & 1); };
  put(0b0100, 4);
  put(bytes.length, version <= 9 ? 8 : 16);
  bytes.forEach((b) => put(b, 8));
  const capacity = dataCodewords(version, ecLevel) * 8;
  put(0, Math.min(4, capacity - bits.length));
  put(0, (8 - (bits.length % 8)) % 8);
  for (let pad = 0xec; bits.length < capacity; pad ^= 0xec ^ 0x11) put(pad, 8);
  const out = [];
  for (let i = 0; i < bits.length; i += 8) out.push(bits.slice(i, i + 8).reduce((a, b) => (a << 1) | b, 0));
  return out;
}

function interleave(data, version, ecLevel) {
  const i = version - 1;
  const blockCount = BLOCKS[ecLevel][i];
  const ecLen = EC_PER_BLOCK[ecLevel][i];
  const total = Math.floor(rawDataModules(version) / 8);
  const shortBlocks = blockCount - (total % blockCount);
  const shortData = Math.floor(total / blockCount) - ecLen;
  const divisor = rsDivisor(ecLen);
  const blocks = [];
  for (let b = 0, k = 0; b < blockCount; b++) {
    const chunk = data.slice(k, k + shortData + (b < shortBlocks ? 0 : 1));
    k += chunk.length;
    blocks.push({ data: chunk, ec: rsRemainder(chunk, divisor) });
  }
  const out = [];
  for (let j = 0; j <= shortData; j++) blocks.forEach((b) => { if (j < b.data.length) out.push(b.data[j]); });
  for (let j = 0; j < ecLen; j++) blocks.forEach((b) => out.push(b.ec[j]));
  return out;
}

// --- Matrix ---

function grid(size) {
  return Array.from({ length: size }, () => new Array(size).fill(false));
}

function drawFunctionPatterns(m, fn, version) {
  const size = m.length;
  const set = (x, y, dark) => { m[y][x] = dark; fn[y][x] = true; };
  for (let i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  for (const [cx, cy] of [[3, 3], [size - 4, 3], [3, size - 4]]) {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.max(Math.abs(dx), Math.abs(dy));
        const x = cx + dx;
        const y = cy + dy;
        if (x >= 0 && x < size && y >= 0 && y < size) set(x, y, d !== 2 && d !== 4);
      }
    }
  }
  const pos = alignmentPositions(version);
  const last = pos.length - 1;
  pos.forEach((ay, i) => pos.forEach((ax, j) => {
    if ((i === 0 && j === 0) || (i === 0 && j === last) || (i === last && j === 0)) return;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) set(ax + dx, ay + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }
  }));
  drawFormat(m, fn, 'L', 0); // reserve the area; real bits are drawn after masking
  if (version >= 7) {
    const bits = versionBits(version);
    for (let i = 0; i < 18; i++) {
      const dark = ((bits >>> i) & 1) === 1;
      const a = size - 11 + (i % 3);
      const b = Math.floor(i / 3);
      set(a, b, dark);
      set(b, a, dark);
    }
  }
}

function drawFormat(m, fn, ecLevel, mask) {
  const size = m.length;
  const bits = formatBits(ecLevel, mask);
  const bit = (i) => ((bits >>> i) & 1) === 1;
  const set = (x, y, dark) => { m[y][x] = dark; fn[y][x] = true; };
  for (let i = 0; i <= 5; i++) set(8, i, bit(i));
  set(8, 7, bit(6));
  set(8, 8, bit(7));
  set(7, 8, bit(8));
  for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i));
  for (let i = 0; i < 8; i++) set(size - 1 - i, 8, bit(i));
  for (let i = 8; i < 15; i++) set(8, size - 15 + i, bit(i));
  set(8, size - 8, true); // the dark module
}

function drawCodewords(m, fn, codewords) {
  const size = m.length;
  let i = 0;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert++) {
      for (let j = 0; j < 2; j++) {
        const x = right - j;
        const upward = ((right + 1) & 2) === 0;
        const y = upward ? size - 1 - vert : vert;
        if (!fn[y][x] && i < codewords.length * 8) {
          m[y][x] = ((codewords[i >>> 3] >>> (7 - (i & 7))) & 1) === 1;
          i++;
        }
      }
    }
  }
}

// Mask conditions with i = row, j = column, as in the standard.
const MASKS = [
  (i, j) => (i + j) % 2 === 0,
  (i) => i % 2 === 0,
  (i, j) => j % 3 === 0,
  (i, j) => (i + j) % 3 === 0,
  (i, j) => (Math.floor(i / 2) + Math.floor(j / 3)) % 2 === 0,
  (i, j) => ((i * j) % 2) + ((i * j) % 3) === 0,
  (i, j) => (((i * j) % 2) + ((i * j) % 3)) % 2 === 0,
  (i, j) => (((i + j) % 2) + ((i * j) % 3)) % 2 === 0,
];

function applyMask(m, fn, mask) {
  const cond = MASKS[mask];
  for (let y = 0; y < m.length; y++) {
    for (let x = 0; x < m.length; x++) if (!fn[y][x] && cond(y, x)) m[y][x] = !m[y][x];
  }
}

/** Penalty score N1 + N2 + N3 + N4 (weights 3, 3, 40, 10). */
export function penalty(m) {
  const size = m.length;
  const lines = [];
  for (let k = 0; k < size; k++) lines.push(m[k], m.map((row) => row[k]));
  let score = 0;
  for (const line of lines) {
    // N1: runs of five or more same-colour modules.
    let run = 1;
    for (let k = 1; k <= size; k++) {
      if (k < size && line[k] === line[k - 1]) { run++; continue; }
      if (run >= 5) score += 3 + (run - 5);
      run = 1;
    }
    // N3: 1:1:3:1:1 finder-like pattern with four light modules on either side (outside = light).
    const light = (from, to) => {
      for (let k = Math.max(from, 0); k < Math.min(to, size); k++) if (line[k]) return false;
      return true;
    };
    for (let k = 0; k + 7 <= size; k++) {
      if (line[k] && !line[k + 1] && line[k + 2] && line[k + 3] && line[k + 4] && !line[k + 5] && line[k + 6]
        && (light(k - 4, k) || light(k + 7, k + 11))) score += 40;
    }
  }
  // N2: 2x2 blocks of one colour.
  for (let y = 0; y + 1 < size; y++) {
    for (let x = 0; x + 1 < size; x++) {
      const c = m[y][x];
      if (c === m[y][x + 1] && c === m[y + 1][x] && c === m[y + 1][x + 1]) score += 3;
    }
  }
  // N4: 10 points per full 5 % the dark share is away from 50 %.
  const dark = m.reduce((n, row) => n + row.filter(Boolean).length, 0);
  const total = size * size;
  score += Math.floor((Math.abs(dark * 2 - total) * 10) / total) * 10;
  return score;
}

/**
 * Encode text (UTF-8) or bytes as a QR code.
 * @param {string|Uint8Array} input
 * @param {{ ecLevel?: 'L'|'M'|'Q'|'H', minVersion?: number, mask?: number }} [options]
 *   mask forces one of the eight masks; by default the lowest penalty wins (ties: lowest number).
 * @returns {{ version: number, ecLevel: string, mask: number, size: number, modules: boolean[][] }}
 * @throws {RangeError} if the input does not fit version 10 at this level, or an option is invalid
 */
export function encodeQr(input, { ecLevel = 'M', minVersion = 1, mask } = {}) {
  if (!EC_LEVELS.includes(ecLevel)) throw new RangeError(`Unknown EC level: ${ecLevel}`);
  if (mask !== undefined && !(Number.isInteger(mask) && mask >= 0 && mask < 8)) throw new RangeError(`Bad mask: ${mask}`);
  const bytes = typeof input === 'string' ? new TextEncoder().encode(input) : input;
  let version = Math.max(1, minVersion);
  while (version <= MAX_VERSION && byteCapacity(version, ecLevel) < bytes.length) version++;
  if (version > MAX_VERSION) throw new RangeError(`Data too long for a version ${MAX_VERSION} QR code`);

  const size = version * 4 + 17;
  const base = grid(size);
  const fn = grid(size);
  drawFunctionPatterns(base, fn, version);
  drawCodewords(base, fn, interleave(dataBytes(Array.from(bytes), version, ecLevel), version, ecLevel));

  let best = null;
  for (const candidate of mask === undefined ? [0, 1, 2, 3, 4, 5, 6, 7] : [mask]) {
    const m = base.map((row) => row.slice());
    applyMask(m, fn, candidate);
    drawFormat(m, fn, ecLevel, candidate);
    const score = penalty(m);
    if (!best || score < best.score) best = { score, mask: candidate, modules: m };
  }
  return { version, ecLevel, mask: best.mask, size, modules: best.modules };
}

/** Matrix as text, one row per line, '#' dark and '.' light (the fixture format). */
export function qrToText(modules) {
  return modules.map((row) => row.map((d) => (d ? '#' : '.')).join('')).join('\n');
}
