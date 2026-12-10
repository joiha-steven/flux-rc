# Config model

The UI edits one plain JSON object, the **config**. `site/src/core/` turns it into the 15 protocol fields
(see `protocol.md`). The same object is what gets saved in `localStorage` and put in share links,
so keep it JSON-serialisable and versioned.

Numeric settings are stored as **raw field values**, so encoding is a direct copy. Helpers in
`site/src/core/scales.js` convert them for display (°C, seconds, level numbers, sensitivity).

```js
{
  version: 1,

  // Mode set used when the light runs on one cell.
  single: {
    enabled: true,            // false = "I won't use it with one cell"
    modes: [Mode, Mode | null, Mode | null, Mode | null],   // modes[0] is never null
  },

  // Mode set used when the light runs on two cells in series.
  dual: {
    enabled: false,           // false = "I won't use it with two cells"
    cells: 'li-ion',          // 'li-ion' (2S) | 'cr123a' (2SP)
    modes: [Mode, Mode | null, Mode | null, Mode | null],
  },

  memory: 'hybrid',           // 'none' | 'standard' | 'hybrid'
  protection: true,           // lithium-ion low-voltage protection
  stretch: true,              // battery stretch

  bounce:        { action: 'keep', value: 179 },  // 'keep' | 'off' | 'set'; value 1–254
  switchTimeout: { action: 'keep', value: 16 },   // 'keep' | 'set'; value 1–63
  thermal:       { action: 'keep', value: 13 },   // 'keep' | 'none' | 'set'; value 1–60
  singleLimit:   { action: 'keep', value: 27 },   // 'keep' | 'set'; value 1–30
  dualLimit:     { action: 'keep', value: 31 },   // 'keep' | 'none' | 'set'; value 1–31
  pin:           { action: 'keep', digits: [2, 2, 2] },  // 'keep' | 'set'; d1 1–4, d2 1–8, d3 1–8, not 4-8-8 (isValidPin)
}
```

A `null` mode means "not in use".

```js
Mode =
  | { type: 'level', level: 1..32 }
  | { type: 'afterburning' }
  | { type: 'moonlight' }
  | { type: 'sos' }
  | { type: 'strobe' }
  | { type: 'beacon' }
  | { type: 'signal', color: 'red' | 'white', double: boolean,
      onMs: 64 | 250, offMs: 32 | 250 | 1000 | 3000 }
```

## Field mapping summary

| Config | Field | Encoding |
|--------|------:|----------|
| `single.modes` / `dual.modes` | 0–7 | mode codes, compaction and group mirroring as in `protocol.md` section 4 |
| `memory`, `protection`, `stretch`, `dual.cells` | 8 | sum; NULL when the sum is 0 |
| `switchTimeout` | 9 | `keep` → NULL, `set` → value |
| `thermal` | 10 | `keep` → NULL, `none` → 127, `set` → value |
| `singleLimit` | 11 | `keep` → NULL, `set` → value |
| `dualLimit` | 12 | `keep` → NULL, `none` → 32, `set` → value |
| `pin` | 13 | `keep` → NULL, `set` → (d1−1)·64 + (d2−1)·8 + (d3−1) |
| `bounce` | 14 | `keep` → NULL, `off` → 255, `set` → value |

`dual.cells` only counts when `dual.enabled` is true.

## Default config

Two groups enabled is the common case for lights that take both one 18650 and two CR123A cells, but
the default keeps it simple: single cell on with four modes, dual off, everything advanced on
`keep`.

```js
single.modes = [
  { type: 'level', level: 6 },
  { type: 'level', level: 14 },
  { type: 'level', level: 21 },
  { type: 'level', level: 28 },
]
dual.modes = [
  { type: 'level', level: 6 },
  { type: 'level', level: 14 },
  { type: 'level', level: 21 },
  { type: 'afterburning' },
]
memory = 'hybrid', protection = true, stretch = true, everything else 'keep'
```

## Share links

New links are `/#s=` + a 22-character short code (`site/src/core/share-code.js`). Older links are
`/#c=` + base64url(JSON of the config); they still open. Both decode through `normalizeConfig`; a
link that fails to decode shows the "bad link" toast.

### Short code, format version 1

The config is normalized, then packed most significant bit first into 132 bits and written as 22
base64url characters (`A–Z a–z 0–9 - _`, 6 bits each, no padding). The default config is
`BhhxU4BhxVDZZkA1o8SVWz`.

| Bits | Width | Content |
|-----:|------:|---------|
| 0–5 | 6 | format version, `1` (so the first character is always `B`) |
| 6 | 1 | `single.enabled` |
| 7–34 | 4 × 7 | `single.modes[0..3]`, mode codes below |
| 35 | 1 | `dual.enabled` |
| 36 | 1 | `dual.cells`: 0 `li-ion`, 1 `cr123a` |
| 37–64 | 4 × 7 | `dual.modes[0..3]` |
| 65–66 | 2 | `memory`: 0 `none`, 1 `standard`, 2 `hybrid` |
| 67 | 1 | `protection` |
| 68 | 1 | `stretch` |
| 69–70 | 2 | `bounce.action`: 0 `keep`, 1 `off`, 2 `set` |
| 71–78 | 8 | `bounce.value` (1–254) |
| 79 | 1 | `switchTimeout.action`: 0 `keep`, 1 `set` |
| 80–85 | 6 | `switchTimeout.value` (1–63) |
| 86–87 | 2 | `thermal.action`: 0 `keep`, 1 `none`, 2 `set` |
| 88–93 | 6 | `thermal.value` (1–60) |
| 94 | 1 | `singleLimit.action`: 0 `keep`, 1 `set` |
| 95–99 | 5 | `singleLimit.value` − 1 (0–29) |
| 100–101 | 2 | `dualLimit.action`: 0 `keep`, 1 `none`, 2 `set` |
| 102–106 | 5 | `dualLimit.value` − 1 (0–30) |
| 107 | 1 | `pin.action`: 0 `keep`, 1 `set` |
| 108–109 | 2 | `pin.digits[0]` − 1 |
| 110–112 | 3 | `pin.digits[1]` − 1 |
| 113–115 | 3 | `pin.digits[2]` − 1 |
| 116–131 | 16 | CRC-16/CCITT (poly 0x1021, init 0xFFFF, no reflection) over bits 0–115 |

Values are stored even when the action is `keep`, so the round trip is exact.

Mode code (7 bits): `0` not in use (never valid for slot 0), `1–32` level 1–32, `33` afterburning,
`34` moonlight, `35` SOS, `36` strobe, `37` beacon, `38–69` signal with `38 + i` where
`i = white·1 + double·2 + (onMs = 64)·4 + offIndex·8` and `offIndex` is the position of `offMs` in
`[32, 250, 1000, 3000]`. Codes 70–127 are invalid.

The decoder throws `ConfigError` for a different version, a length other than 22, a character
outside the alphabet, a checksum mismatch, or any field out of range. A new format must use a new
version number; keep decoding version 1.
