// The config behind the printed card's QR code and link. No DOM, so it can be tested directly.
import { defaultConfig } from '../core/index.js';

/**
 * Without "Include PIN" the card must not carry the PIN in any form: the short code stores the digits even when the
 * PIN action is "keep" (a PIN set earlier and then switched back to "keep" still has its digits), so the digits go
 * back to the defaults and the action to "keep" whatever they were.
 */
export function cardConfig(config, includePin) {
  if (includePin) return config;
  return { ...config, pin: { action: 'keep', digits: [...defaultConfig().pin.digits] } };
}
