// The printed card leaves the PIN out unless "Include PIN" is ticked, and its QR code must not carry it
// either. share-dialog.js uses the DOM, so this checks the same rule on the pure short-link code.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { encodeShareCode, decodeShareCode } from '../src/core/share-code.js';
import { normalizeConfig, defaultConfig } from '../src/core/index.js';

test('a card link without the PIN keeps neither the PIN action nor its digits', () => {
  const config = normalizeConfig({ ...defaultConfig(), pin: { action: 'set', digits: [3, 7, 5] } });
  const safe = { ...config, pin: { action: 'keep', digits: [...defaultConfig().pin.digits] } };
  const back = decodeShareCode(encodeShareCode(safe));
  assert.equal(back.pin.action, 'keep');
  assert.deepEqual(back.pin.digits, defaultConfig().pin.digits);
  assert.notDeepEqual(encodeShareCode(safe), encodeShareCode(config));
});
