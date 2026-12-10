// Prints QR samples as JSON for scripts/qr-check.swift (optional tooling, not used by tests):
//   node scripts/qr-samples.mjs | swift scripts/qr-check.swift
// Covers short share links, every version 1-10 at its exact byte capacity and one byte over,
// each EC level, and every forced mask.
import { defaultConfig } from '../site/src/core/index.js';
import { encodeShareCode } from '../site/src/core/share-code.js';
import { encodeQr, byteCapacity, EC_LEVELS, MAX_VERSION, qrToText } from '../site/src/core/qr.js';
import { QUICK_PRESETS } from '../site/src/data/quick-presets.js';

const ORIGIN = 'https://flux-rc.stevensdesk.com/#s=';
const filler = (n) => Array.from({ length: n }, (_, i) => String.fromCharCode(33 + ((i * 7) % 94))).join('');

const inputs = [];
const links = [defaultConfig(), ...QUICK_PRESETS.map((p) => p.config)].map((c) => ORIGIN + encodeShareCode(c));
for (const ecLevel of EC_LEVELS) {
  links.forEach((text, i) => inputs.push({ name: `link-${i}-${ecLevel}`, text, ecLevel }));
  for (let v = 1; v <= MAX_VERSION; v++) {
    const cap = byteCapacity(v, ecLevel);
    inputs.push({ name: `v${v}-${ecLevel}-full`, text: filler(cap), ecLevel });
    if (v < MAX_VERSION) inputs.push({ name: `v${v}-${ecLevel}-over`, text: filler(cap + 1), ecLevel });
  }
}
for (let mask = 0; mask < 8; mask++) inputs.push({ name: `mask-${mask}`, text: links[0], ecLevel: 'M', mask });
inputs.push({ name: 'utf8', text: 'Đèn pin — 懐中電灯', ecLevel: 'Q' });

const out = inputs.map(({ name, text, ecLevel, mask }) => {
  const qr = encodeQr(text, { ecLevel, mask });
  return { name, text, ecLevel, version: qr.version, mask: qr.mask, rows: qrToText(qr.modules).split('\n') };
});
process.stdout.write(JSON.stringify(out));
