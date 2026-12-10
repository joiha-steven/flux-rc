# QR codes

`site/src/core/qr.js` is a QR encoder written from ISO/IEC 18004: byte mode, versions 1–10, error
correction L/M/Q/H (default M), the smallest version that fits, all eight masks scored with the
four penalty rules (N3 treats the area outside the symbol as light), format and version
information. `encodeQr(text, { ecLevel, minVersion, mask })` returns `{ version, ecLevel, mask,
size, modules }`, where `modules[row][col]` is `true` for dark. Rendering (with a 4-module quiet
zone) is up to the caller.

A short share link (`https://flux-rc.stevensdesk.com/#s=` + 22 characters, 57 bytes) is a
version 4 code (33 × 33) at level M.

## How it was verified

`scripts/qr-samples.mjs` encodes 113 samples: the share links of the default config and the six
quick templates at every level, text of exactly the byte capacity of each version 1–10 and one byte
over (forcing the next version) at every level, the same link with each of the eight masks forced,
and one UTF-8 string. `scripts/qr-check.swift` draws each matrix at 8 px per module with a
4-module quiet zone and decodes it with macOS CoreImage (`CIDetector`, type QR code), an
independent decoder. All 113 decoded to the exact input on 2026-12-10.

Nine of those verified matrices are frozen in `test/fixtures/qr/` (one row per line, `#` dark,
`.` light; `samples.json` lists text, level, version and mask). `test/qr.test.js` checks the encoder
reproduces them exactly, plus finder, separator and timing patterns, the dark module, both format
copies, and format, version, capacity and alignment values against the standard's tables.

Never edit a fixture to make a test pass. If the encoder changes on purpose (for example the mask
choice), re-run the check below and only then refreeze.

## Re-running the check (macOS, optional)

```sh
node scripts/qr-samples.mjs | swift scripts/qr-check.swift
```

It prints one line per sample and ends with `113/113 decoded exactly`; the exit code is non-zero
if any sample fails. Tests never need Swift.
