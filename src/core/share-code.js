// Short share code: a normalized config packed into 132 bits, written as 22 base64url characters.
// Layout, bit by bit: docs/config-model.md, "Short share links". No DOM, no atob/btoa.
import { normalizeConfig, ConfigError } from './config.js';

export const SHARE_CODE_VERSION = 1;
export const SHARE_CODE_LENGTH = 22;

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const SIMPLE = ['afterburning', 'moonlight', 'sos', 'strobe', 'beacon'];
const OFF_MS = [32, 250, 1000, 3000];
const MEMORY = ['none', 'standard', 'hybrid'];
const CELLS = ['li-ion', 'cr123a'];

// Advanced settings in packing order. `bits` holds (value - offset); must match config.js ranges.
const SETTINGS = [
  { key: 'bounce', actions: ['keep', 'off', 'set'], bits: 8, offset: 0, min: 1, max: 254 },
  { key: 'switchTimeout', actions: ['keep', 'set'], bits: 6, offset: 0, min: 1, max: 63 },
  { key: 'thermal', actions: ['keep', 'none', 'set'], bits: 6, offset: 0, min: 1, max: 60 },
  { key: 'singleLimit', actions: ['keep', 'set'], bits: 5, offset: 1, min: 1, max: 30 },
  { key: 'dualLimit', actions: ['keep', 'none', 'set'], bits: 5, offset: 1, min: 1, max: 31 },
];
const actionBits = (actions) => (actions.length > 2 ? 2 : 1);

// Mode code (7 bits): 0 not in use, 1-32 level, 33-37 SIMPLE, 38-69 signal (38 + index).
function modeToCode(mode) {
  if (mode === null) return 0;
  if (mode.type === 'level') return mode.level;
  const simple = SIMPLE.indexOf(mode.type);
  if (simple >= 0) return 33 + simple;
  return 38 + (mode.color === 'white' ? 1 : 0) + (mode.double ? 2 : 0)
    + (mode.onMs === 64 ? 4 : 0) + OFF_MS.indexOf(mode.offMs) * 8;
}

function codeToMode(code) {
  if (code === 0) return null;
  if (code <= 32) return { type: 'level', level: code };
  if (code <= 37) return { type: SIMPLE[code - 33] };
  if (code <= 69) {
    const v = code - 38;
    return { type: 'signal', color: v & 1 ? 'white' : 'red', double: Boolean(v & 2),
      onMs: v & 4 ? 64 : 250, offMs: OFF_MS[v >> 3] };
  }
  throw new ConfigError(`Bad mode code ${code}`);
}

// CRC-16/CCITT (poly 0x1021, init 0xFFFF) over a bit array.
function crc16(bits) {
  let crc = 0xffff;
  for (const bit of bits) {
    const top = ((crc >> 15) & 1) ^ bit;
    crc = (crc << 1) & 0xffff;
    if (top) crc ^= 0x1021;
  }
  return crc;
}

class BitWriter {
  constructor() { this.bits = []; }
  put(value, count) {
    for (let i = count - 1; i >= 0; i--) this.bits.push((value >> i) & 1);
  }
}

class BitReader {
  constructor(bits) { this.bits = bits; this.pos = 0; }
  take(count) {
    let v = 0;
    for (let i = 0; i < count; i++) v = (v << 1) | this.bits[this.pos++];
    return v;
  }
}

/**
 * Pack a config into the short share code (22 URL-safe characters).
 * @param {object} config any config; it is normalized first
 * @returns {string}
 */
export function encodeShareCode(config) {
  const c = normalizeConfig(config);
  const w = new BitWriter();
  w.put(SHARE_CODE_VERSION, 6);
  w.put(c.single.enabled ? 1 : 0, 1);
  c.single.modes.forEach((m) => w.put(modeToCode(m), 7));
  w.put(c.dual.enabled ? 1 : 0, 1);
  w.put(CELLS.indexOf(c.dual.cells), 1);
  c.dual.modes.forEach((m) => w.put(modeToCode(m), 7));
  w.put(MEMORY.indexOf(c.memory), 2);
  w.put(c.protection ? 1 : 0, 1);
  w.put(c.stretch ? 1 : 0, 1);
  for (const s of SETTINGS) {
    w.put(s.actions.indexOf(c[s.key].action), actionBits(s.actions));
    w.put(c[s.key].value - s.offset, s.bits);
  }
  w.put(c.pin.action === 'set' ? 1 : 0, 1);
  c.pin.digits.forEach((d, i) => w.put(d - 1, [2, 3, 3][i]));
  w.put(crc16(w.bits), 16);
  let out = '';
  for (let i = 0; i < w.bits.length; i += 6) {
    let v = 0;
    for (let j = 0; j < 6; j++) v = (v << 1) | (w.bits[i + j] ?? 0);
    out += ALPHABET[v];
  }
  return out;
}

/**
 * Unpack a short share code. Every field is range-checked and the checksum must match.
 * @param {string} code
 * @returns {object} a normalized config
 * @throws {ConfigError} if the code is damaged, truncated or from another format version
 */
export function decodeShareCode(code) {
  if (typeof code !== 'string') throw new ConfigError('Share code must be a string');
  const bits = [];
  for (const ch of code) {
    const v = ALPHABET.indexOf(ch);
    if (v < 0) throw new ConfigError(`Bad character in share code: ${ch}`);
    for (let j = 5; j >= 0; j--) bits.push((v >> j) & 1);
  }
  if (bits.length >= 6) {
    const version = new BitReader(bits).take(6);
    if (version !== SHARE_CODE_VERSION) throw new ConfigError(`Unsupported share code version ${version}`);
  }
  if (code.length !== SHARE_CODE_LENGTH) throw new ConfigError(`Share code needs ${SHARE_CODE_LENGTH} characters`);
  const payload = bits.slice(0, 116);
  const r = new BitReader(bits);
  r.pos = 116;
  if (r.take(16) !== crc16(payload) || bits.slice(132).some((b) => b)) {
    throw new ConfigError('Share code checksum does not match');
  }
  return normalizeConfig(readPayload(new BitReader(payload)));
}

function check(ok, what) {
  if (!ok) throw new ConfigError(`Bad ${what} in share code`);
}

function readGroup(r, withCells) {
  const group = { enabled: r.take(1) === 1 };
  if (withCells) group.cells = CELLS[r.take(1)];
  group.modes = [0, 1, 2, 3].map(() => codeToMode(r.take(7)));
  check(group.modes[0] !== null, 'first mode');
  return group;
}

function readPayload(r) {
  r.take(6); // version, checked by the caller
  const out = { version: 1, single: readGroup(r, false), dual: readGroup(r, true) };
  out.memory = MEMORY[r.take(2)];
  check(out.memory !== undefined, 'memory');
  out.protection = r.take(1) === 1;
  out.stretch = r.take(1) === 1;
  for (const s of SETTINGS) {
    const action = s.actions[r.take(actionBits(s.actions))];
    const value = r.take(s.bits) + s.offset;
    check(action !== undefined && value >= s.min && value <= s.max, s.key);
    out[s.key] = { action, value };
  }
  out.pin = { action: r.take(1) ? 'set' : 'keep', digits: [r.take(2) + 1, r.take(3) + 1, r.take(3) + 1] };
  return out;
}
