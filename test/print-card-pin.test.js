// The printed card leaves the PIN out unless "Include PIN" is ticked, and its QR code and link must not carry it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cardConfig } from '../site/src/ui/card-config.js';
import { encodeShareCode, decodeShareCode } from '../site/src/core/share-code.js';
import { normalizeConfig, defaultConfig } from '../site/src/core/index.js';

const DEFAULT_DIGITS = defaultConfig().pin.digits;

for (const action of ['set', 'keep']) {
  test(`card without PIN: a PIN on "${action}" with digits 3-7-5 leaves no trace in the short code`, () => {
    const config = normalizeConfig({ ...defaultConfig(), pin: { action, digits: [3, 7, 5] } });
    const back = decodeShareCode(encodeShareCode(cardConfig(config, false)));
    assert.equal(back.pin.action, 'keep');
    assert.deepEqual(back.pin.digits, DEFAULT_DIGITS);
    assert.deepEqual({ ...back, pin: null }, { ...config, pin: null }, 'everything else is unchanged');
  });
}

test('card with "Include PIN" keeps the config as it is', () => {
  const config = normalizeConfig({ ...defaultConfig(), pin: { action: 'set', digits: [3, 7, 5] } });
  assert.equal(cardConfig(config, true), config);
});
