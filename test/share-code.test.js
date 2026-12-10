import { test } from 'node:test';
import assert from 'node:assert/strict';
import { defaultConfig, normalizeConfig, parseSource } from '../site/src/core/index.js';
import { encodeShareCode, decodeShareCode, SHARE_CODE_LENGTH } from '../site/src/core/share-code.js';
import { encodeShare, decodeShare, hasShare } from '../site/src/ui/share.js';
import { QUICK_PRESETS } from '../site/src/data/quick-presets.js';
import { PRESETS } from '../site/src/data/presets.js';

const roundTrip = (c) => decodeShareCode(encodeShareCode(c));

// mulberry32: small seeded PRNG so a failing config can be rebuilt from its seed.
function prng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randomConfig(rand) {
  const int = (min, max) => min + Math.floor(rand() * (max - min + 1));
  const pick = (list) => list[int(0, list.length - 1)];
  const mode = (allowNull) => {
    const kind = int(allowNull ? 0 : 1, 8);
    if (kind === 0) return null;
    if (kind <= 2) return { type: 'level', level: int(1, 32) };
    if (kind <= 4) {
      return { type: 'signal', color: pick(['red', 'white']), double: rand() < 0.5,
        onMs: pick([64, 250]), offMs: pick([32, 250, 1000, 3000]) };
    }
    return { type: pick(['afterburning', 'moonlight', 'sos', 'strobe', 'beacon']) };
  };
  const modes = () => [mode(false), mode(true), mode(true), mode(true)];
  const setting = (actions, min, max) => ({ action: pick(actions), value: int(min, max) });
  return {
    version: 1,
    single: { enabled: rand() < 0.5, modes: modes() },
    dual: { enabled: rand() < 0.5, cells: pick(['li-ion', 'cr123a']), modes: modes() },
    memory: pick(['none', 'standard', 'hybrid']),
    protection: rand() < 0.5,
    stretch: rand() < 0.5,
    bounce: setting(['keep', 'off', 'set'], 1, 254),
    switchTimeout: setting(['keep', 'set'], 1, 63),
    thermal: setting(['keep', 'none', 'set'], 1, 60),
    singleLimit: setting(['keep', 'set'], 1, 30),
    dualLimit: setting(['keep', 'none', 'set'], 1, 31),
    pin: { action: pick(['keep', 'set']), digits: [int(1, 4), int(1, 8), int(1, 8)] },
  };
}

test('default config round-trips in 22 characters', () => {
  const code = encodeShareCode(defaultConfig());
  assert.equal(code.length, SHARE_CODE_LENGTH);
  assert.match(code, /^[A-Za-z0-9_-]+$/);
  assert.deepEqual(roundTrip(defaultConfig()), defaultConfig());
});

test('quick templates and vendor presets round-trip', () => {
  for (const p of QUICK_PRESETS) assert.deepEqual(roundTrip(p.config), normalizeConfig(p.config), p.id);
  for (const p of PRESETS) {
    const config = parseSource(p.source);
    assert.deepEqual(roundTrip(config), normalizeConfig(config), p.id);
  }
});

test('5000 random configs round-trip exactly (seeded)', () => {
  const seen = { modes: new Set(), signals: new Set(), actions: new Set(), cells: new Set(), nulls: 0, off: 0 };
  for (let seed = 1; seed <= 5000; seed++) {
    const config = randomConfig(prng(seed));
    assert.deepEqual(normalizeConfig(config), config, `generator made an unnormalized config, seed ${seed}`);
    const code = encodeShareCode(config);
    assert.equal(code.length, SHARE_CODE_LENGTH);
    assert.deepEqual(decodeShareCode(code), config, `seed ${seed}`);
    for (const m of [...config.single.modes, ...config.dual.modes]) {
      if (m === null) { seen.nulls++; continue; }
      seen.modes.add(m.type);
      if (m.type === 'signal') seen.signals.add(`${m.color}${m.double}${m.onMs}${m.offMs}`);
    }
    for (const k of ['bounce', 'switchTimeout', 'thermal', 'singleLimit', 'dualLimit', 'pin']) {
      seen.actions.add(`${k}:${config[k].action}`);
    }
    seen.cells.add(config.dual.cells);
    if (!config.single.enabled || !config.dual.enabled) seen.off++;
  }
  // The generator really covers the space it claims to.
  assert.equal(seen.modes.size, 7);
  assert.equal(seen.signals.size, 32);
  assert.equal(seen.actions.size, 15);
  assert.equal(seen.cells.size, 2);
  assert.ok(seen.nulls > 0 && seen.off > 0);
});

test('range edges round-trip', () => {
  const c = defaultConfig();
  Object.assign(c, {
    bounce: { action: 'set', value: 254 }, switchTimeout: { action: 'set', value: 63 },
    thermal: { action: 'set', value: 60 }, singleLimit: { action: 'set', value: 30 },
    dualLimit: { action: 'set', value: 31 }, pin: { action: 'set', digits: [4, 8, 8] },
  });
  assert.deepEqual(roundTrip(c), c);
  for (const k of ['bounce', 'switchTimeout', 'thermal', 'singleLimit', 'dualLimit']) c[k].value = 1;
  c.pin.digits = [1, 1, 1];
  assert.deepEqual(roundTrip(c), c);
});

test('rejects truncated, corrupted, padded and wrong-version codes', () => {
  const code = encodeShareCode(QUICK_PRESETS[3].config);
  for (let n = 0; n < code.length; n++) assert.throws(() => decodeShareCode(code.slice(0, n)), /share code|Share code/);
  assert.throws(() => decodeShareCode(`${code}A`));
  assert.throws(() => decodeShareCode(`${code.slice(0, 5)}!${code.slice(6)}`), /Bad character/);
  // Every single-character change is caught (CRC-16 catches all errors within 16 bits).
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  for (let i = 1; i < code.length; i++) {
    for (const ch of alphabet) {
      if (ch === code[i]) continue;
      assert.throws(() => decodeShareCode(code.slice(0, i) + ch + code.slice(i + 1)), `position ${i} -> ${ch}`);
    }
  }
  assert.throws(() => decodeShareCode(`C${code.slice(1)}`), /version 2/);
  assert.throws(() => decodeShareCode(`A${code.slice(1)}`), /version 0/);
  assert.throws(() => decodeShareCode(null));
});

test('share.js writes #s= links and still reads old #c= links', () => {
  const config = QUICK_PRESETS[5].config;
  const code = encodeShare(config);
  assert.ok(hasShare(`#s=${code}`) && hasShare('#c=e30') && !hasShare('#x=1'));
  assert.deepEqual(decodeShare(`#s=${code}`), normalizeConfig(config));
  const old = Buffer.from(JSON.stringify(config)).toString('base64url');
  assert.deepEqual(decodeShare(`#c=${old}`), normalizeConfig(config));
  // A partial old config fills in defaults, exactly as before.
  assert.deepEqual(decodeShare(`#c=${Buffer.from('{"memory":"none"}').toString('base64url')}`),
    { ...defaultConfig(), memory: 'none' });
  assert.throws(() => decodeShare('#c=not json'));
  assert.throws(() => decodeShare(`#s=${code.slice(0, -1)}`));
});
