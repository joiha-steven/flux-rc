# UI design

flux-rc is one static page. No accounts, no server, no build step. Everything is stored in the
browser.

Paths such as `index.html`, `sw.js`, `src/`, `styles/` and `locales/` are in `site/`, the folder that is deployed;
`scripts/`, `test/` and `docs/` are at the repo root.

**Visual reference: [`design-reference.jpg`](design-reference.jpg).** Match its look: layout,
spacing, type, tile photos, colours. Its numbers are placeholders and partly wrong: real levels are
1–32 and every %/W number must come from `LEVELS` / `AFTERBURNING` in `src/core/` (the page builds the
labels with `modeLabel` in `src/ui/mode-text.js`, which matches core's `describeMode` in English).

The structure deliberately follows the original lux-rc programmer (battery group, row of four mode
tiles with up/down arrows, row of option tiles, locked advanced section, Program button), so people
who know that page feel at home.

## Principles

- **Light and dark.** The page follows the browser's colour-scheme setting at first; a topbar
  button flips to the other theme and remembers it (see Theme). Tile photos are dark in both themes, so text drawn on them stays light.
- **The Program screen is always dark**, in both themes: people hold the light up to a dark
  screen in a dim room, and the flashing square sits on black. `.program` pins `color-scheme: dark`.
- **One screen, top to bottom**, in the same order as the original.
- **Plain words.** "Level 21 · 10 % · 3 W", "Starts in the last mode used". Raw field numbers only
  in Packet details.
- **Dangerous settings are opt-in.** Vendor safety settings sit in the collapsed Advanced section
  and default to "Keep current".

## Tokens

Each colour is declared once as `light-dark(light, dark)` in `styles/tokens.css`.

| Token | Light | Dark | Use |
|-------|-------|------|-----|
| `--bg` | `#e7e3da` | `#1d1e1c` | shell (page, with the dot grille and noise) |
| `--surface` | `#efebe3` | `#252623` | panels: footer bar, Advanced panel, dialogs, tile cards |
| `--surface-2` | `#e8e5de` | `#2d2e2b` | list items, hover on flat controls, the selected preset face |
| `--line` | `#cdc9bf` | `#3a3b37` | 1 px borders on panels (decorative, not text) |
| `--hair` | `#cfc9bc` | `#343531` | hairline above each page section |
| `--dot` | black 0.07 | white 0.045 | the dot grille on the page background |
| `--text` | `#24231f` | `#e8e6de` | main text |
| `--muted` | `#5f5b52` | `#a4a197` | secondary text, device labels |
| `--key`, `--key-hover`, `--key-edge` | `#f7f5f0`, `#ffffff`, `#c9c3b6` | `#30312e`, `#373834`, `#454641` | raised key: face, hover face, 1 px rim |
| `--key-hi`, `--key-drop` | white 0.9 / warm shadow | white 0.07 / black | key's top highlight and short drop shadow; pressed = drop gone |
| `--well`, `--well-edge`, `--well-shade` | `#d9d4c8`, `#bdb8ad` | `#151613`, `#0c0d0b` | recessed window: switch track, segmented track, number readouts, text inputs, photo window |
| `--accent` | `#e8962a` | `#eba43b` | amber FILL only: Program key, the lit zone of the Use switch, small state marks (selected preset bar, On dot) |
| `--accent-edge` | `#b46a12` | `#a8701f` | lower rim of the amber key and rim of the On dot |
| `--on-accent` | `#1f1203` | `#1a1205` | text on amber |
| `--accent-strong` | `#844b00` | `#eba43b` | amber as text, border or focus ring: wordmark, focus, checked option card, segmented bar |
| `--danger` | `#c0272d` | `#ff6b6b` | errors |
| `--ok` | `#17703d` | `#5bd68a` | success |
| `--scrim`, `--shadow`, `--accent-glow` | translucent ink | translucent black / amber | dialog backdrop, dialog/toast/menu shadow, afterburning rim |
| `--photo-text`, `--photo-muted`, `--plate` | light ink | same | text and plates drawn on beam photos |

Finish: dark is graphite (`#1d1e1c`), light is warm beige. Both carry a matte instrument texture on `<body>`: a dot grille (one dot every 14 px, `--dot`) and very faint inline-SVG noise (white on dark, black on light). Panels and keys stay flat on top of it.

Material: three depths, told apart by lightness first and a short top-lit shadow second: shell
`--bg` < panel `--surface` < raised key `--key`; recessed windows use `--well`. A raised key has
`--key` face, `--key-edge` rim, `inset 0 1px 0 --key-hi` and `--key-drop`; hover only lightens the
face; pressed sinks 1 px and loses the drop shadow (`--press`, 0.1 s). The Program key is the one
amber key. No glow, no hover lift, no gradients.

Shared controls (`styles/controls.css`): the Use switch is a recessed 44 x 24 track with a raised
round thumb; when on, the thumb sits right and an amber bar lights the exposed left part (position
tells on from off, not just colour). A segmented control is a recessed track whose checked option
is a raised key face in bold with a 2 px `--accent-strong` bar. Option cards in dialogs are raised
keys; the checked one gets a 2 px `--accent-strong` border and a check mark. Text inputs are
recessed windows, selects are raised keys, list items sit on `--surface-2`, toasts and menus are
raised surfaces with a soft shadow, dialogs are panels with a soft shadow.

Contrast (WCAG AA, 4.5:1 for text; computed from the light tokens): light `--muted` `#5f5b52` is 5.3 on `--bg`, 5.4 on
`--surface-2`, 4.6 on `--well` (the lowest case), 6.2 on `--key` and 5.7 on `--surface`; dark `--muted` is at least 4.6 on every
face (`--key-hover` is the lowest). `--text` on `--key` is above 10 in both themes. `--on-accent` on `--accent` 8.8.
Use `--accent` only as a fill with `--on-accent` ink; use `--accent-strong` wherever amber is text or an outline.

Colours that stay literal on purpose: the flashing square (protocol), the Program screen, and
gradients and text shadows over the beam photos.

### Theme

One icon button in the topbar (`#btn-theme`) toggles Dark and Light. The icon shows what a click
does, like the label: a sun in dark ("Switch to light theme"), a moon in light ("Switch to dark
theme"). The first visit follows the browser's colour-scheme setting (and keeps following it if it
changes). A click flips to the other theme and stores it in `localStorage` under `flux-rc:theme`
("light" or "dark"); from then on the stored choice wins. Anything else stored, including an old
"auto", counts as no choice. The theme is set as `<html data-theme>`. A small inline script in
`<head>` applies light (stored, or from the browser) before the stylesheets paint, so there is no flash. A single
`theme-color` meta is dark and `theme.js` switches it to the light background. If storage fails the
toggle still works for the current page view.
Logic: `src/ui/theme.js`.

### Language

A key left of the theme button (`#btn-lang`) shows the current language's short label (EN, VI, DE,
日本語, 简中, 繁中, RU, 한국어, ES) and opens a dropdown menu (`role="menu"`, items `menuitemradio`, each in its own name and
with its own `lang`). Each language has its own page (`/`, `/vi/`, `/de/`, `/ja/`, `/zh/`, `/zh-hant/`, `/ru/`, `/ko/`, `/es/`). Choosing one saves
`flux-rc:lang` and goes to that page, keeping the query and `#hash`; the autosaved config survives.
On `/` only, an inline script in `index.html` sends visitors to their stored or browser language. Keyboard: Enter, Space or ArrowDown opens; arrows, Home, End move; Escape closes
and returns focus; Tab and outside clicks close. The language key and the theme button form one joined pair
(`.topbar-tools`), set apart from the links; a globe icon before the short label marks it as the language switch; the menu drops down right-aligned under the pair
so it stays on screen on phones.

### PIN guide links

Two plain `<a href>` links lead to the PIN guide in the page's own language (`guidePath(code)` in
`src/ui/i18n.js`: `/guide/`, `/vi/guide/`, ...). The top-bar one (`#btn-guide`, `topbar.help`, "PIN help") is a text link next to
"Read serial" at every width (short label "PIN" below 600 px). `scripts/build-pages.mjs` sets
the static `href` per language page, so it is right without JS. The other is a quiet line in the Program dialog's step 3, under the tailcap
link (`program.pin.guideLink`, `.link-button` style, href from `guidePath(locale())`).

### Topbar layout

One row: the wordmark, the two text links (PIN help, Read serial), then the language/theme pair. Below 600 px each link shows its short
label (`.s`: "PIN", "Serial") and the long one (`.l`) is hidden, so both links carry an `aria-label` from `topbar.help` / `topbar.serial`
(`data-i18n-attr`). Under the row: the 3-step strip `.flow` and the supported-lights line `.fits`, side by side from about 600 px and
stacked below; the last step's extra words (`.x`) are hidden on phones. On phones the steps wrap as whole items (connectors hidden), so no language overflows at 320 px.
The bar is the same on the main page, the PIN guide and the serial page (same markup, boxes and height, so nothing shifts between them): on the sub-pages the wordmark is a link home, the
current page's link has `aria-current="page"` (a short amber underline), there is no tagline and no Program key (the way back to the programmer is the wordmark and the
footer link). The sub-page copy is generated by `src/ui/header-html.js` (marker `site-header`); `test/header.test.js` keeps it equal to `index.html`.
One grid in `styles/layout.css` (wordmark column `minmax(min-content, 1fr)`; below 400 px a smaller wordmark and tighter links, below 340 px smaller again). Logic: `src/ui/language-menu.js`, `src/ui/i18n.js`. Ja, zh-Hans, zh-Hant and ko
use system CJK fonts after Plum Sans (`styles/tokens.css`); Russian uses the bundled Plum Cyrillic subsets
(`styles/fonts.css`, downloaded only when Cyrillic text is on the page).

Radius by function: 12 px on panels and cards (`--radius`), 8 px on keys and windows (`--radius-s`),
6 px on keys inside a cluster (`--radius-xs`), 4 px on printed plates (`--radius-plate`). 8 px spacing grid. Content max width 1080 px,
centred, 24 px gutters (16 px on phones).

## Typography

Fonts are self-hosted from `assets/fonts/` via `styles/fonts.css` (load it first):

- **Plum Sans** (Inter-based) for all text. `font-family: "Plum Sans", system-ui, sans-serif`.
- **Plum Mono** (JetBrains Mono-based) only where a number or code is the point: the wordmark,
  level numbers and short codes on tiles, loop time, Packet details, PIN
  digits. The tile label (power, percent) and the picker's power and percent are Plum Sans, not mono. Not for subtitles or descriptions. Note its 400 weight already renders fairly heavy.

Scale (px, line height): caption 12/16, small 13/18, body 15/22, title 18/24 (section headings),
display 24/28 (dialog titles), tile number 40/1 desktop and 32/1 phone.
Weights: 400 body, 500 labels and buttons, 600 headings. Nothing bolder.
Letter spacing: -0.01em on 18 px and up; +0.02em on the wordmark; 0 elsewhere. No all-caps text
except device labels: "Level" on tiles and the Behaviour card labels (MEMORY, LI-ION PROTECTION, ...).
They are 11-12 px, weight 500, +0.08em, `--muted`, and the all-caps is CSS `text-transform` (the
locale strings stay in normal case). Values next to them are body size, weight 500, `--text`.
Numbers use tabular figures (`font-variant-numeric: tabular-nums`) everywhere they can change.

What makes a page look machine-made, and must be avoided: everything in the same size and weight,
monospace used as decoration, centred text in cards, pills everywhere, uneven gaps. Use one left
edge per section, consistent 8 px rhythm, and let size and weight (not colour) carry hierarchy.

## Assets (`assets/`)

| File | Use |
|------|-----|
| `beam-moonlight.webp` | Red moonlight |
| `beam-low.webp` | Levels 1–12 |
| `beam-medium.webp` | Levels 13–20 |
| `beam-high.webp` | Levels 21–26 |
| `beam-max.webp` | Levels 27–32 |
| `beam-afterburning.webp` | Afterburning |
| `beam-strobe.webp` | 10 Hz strobe, S.O.S., white custom signals |
| `beam-beacon.webp` | Red beacon, red custom signals |
| `battery-1s-li-ion.webp`, `battery-2s-li-ion.webp`, `battery-2s-cr123a.webp` | Group headers (transparent) |

Within one beam band, neighbouring levels must still look different: apply a CSS
`filter: brightness()` from about 0.6 (lowest level of the band) to 1.0 (highest). Tile photos are
portrait; use `object-fit: cover` with `object-position: center 65%` so the lit trail stays in view.

## Layout

| Width | Layout |
|-------|--------|
| < 768 px (phone) | Mode tiles 2 × 2, option cards 2 × 2. |
| 768–1199 px (tablet) | Desktop layout, four tiles per row, slightly smaller tiles. |
| ≥ 1200 px (desktop) | As the reference: four tiles per row with arrows. Page column 1080 px, 1200 px from 1440 px up (`--page-max`). |

At every width the action bar (programming time, More, Program) is sticky at the bottom (at least `--bar-h`; it grows when a long programming-time label wraps, e.g. German or Spanish at 320 px), its content aligned with the page column; `.main` has bottom padding of the bar height plus `--sp-4`, so a grown bar still covers nothing. The Advanced row stays in the page flow, above the end of the page.


### Start-up

`src/ui/boot.js` is the entry module: it calls `loadLocale()` (`src/ui/i18n.js`) to fetch the page's
locale, then imports `app.js`, which renders and sets `data-ready` on `<html>`. No module uses top-level
await (a test checks): a shared module that awaited stopped the non-English pages from starting in Safari.
The boot guard in `index.html` shows "couldn't load" with a Reload key if a script fails or 6 s pass
without `data-ready`; it adds the message above the page instead of replacing it, and CSS hides it once
the app is ready, so a page that is only slow still starts.
### Header

Wordmark "flux-rc" (amber, Plum Mono, letter-spacing 0.02em), then the text links "PIN help" and "Read serial", then the language/theme
pair (outline keys). Under that, the 3-step strip (`.flow`: Pick modes, Enter the PIN, Press Program; step 1 has the amber number) and
the supported-lights line (`topbar.fits`: Oveready BOSS 35/70, Future BOSS, Lux-RC Minion; 371D, 371 v2.0 and 372 v2.0 light engines).
Presets and Saved sit by the title of the template block. Arrangement per width: see Topbar layout above.

### Quick start ("Start from a template")

A numbered section (`01`, amber mono, then `quick.title`), a hairline `--hair` above it. By the title, two quiet text keys: "More from the light makers"
(`#btn-presets`, opens the Presets dialog) and "My saved setups" (`#btn-saved`, with the count when above 0, refreshed when the Saved dialog closes).
Below, one recessed housing (`.tpls`: `--well`, `--well-shade`, 4 px padding) holding six raised keys (`.tpl`): Everyday, Tactical, Gentle, Camp,
Simple, Power (`QUICK_PRESETS`). 2 columns on phones, 3 from 640 px, 6 from 1000 px. Each key shows an LED ladder (`.leds`: one column per mode,
five cells per column, lit amber up to that mode's level), the name, and a muted subtitle "<what it is> · N modes". The key equal to the current
config (`aria-pressed="true"`, computed from the config, so changing any tile or setting clears it) gets a 1 px `--accent-strong` ring.
One tap loads a preset with an Undo toast.

### Mode groups ("One cell", "Two cells in series")

No frame: each group is a section on the page. The modes section is numbered `02` (Behaviour `03`), each with a hairline above.
Header row: battery image (about 80 × 24 px), `h3` title, the runtime cell picker "Runtime on [cell] (i)" (from 900 px next to the title; on phones its own full-width line under it; the error and the note follow the head), monospace subtitle ("1 × 3.7 V Li-ion",
"2 × 3.7 V Li-ion in series" or "2 × CR123A (series)"; for Li-ion a second line lists common sizes,
"18650, 18350, 21700…", because the driver cares about the cell voltage, not the size). Right side: a switch "Own modes" (its accessible name stays "Use one cell" / "Use two cells in series"; off means the group copies the other group's modes, as the note then says) and, for two
cells, a segmented control "2 × Li-ion" / "2 × CR123A".

When a group is off it collapses to one quiet line under a dashed hairline: smaller title, a dimmed battery, one sentence ("Not used. This set copies the
one-cell modes.", or two-cell, or "Modes stay as they are on the light" when both are off) and the switch. No tiles, no recessed note.

**Mode tile** (a card, aspect 1 : 1.22; `styles/tiles.css`):

- Card: `--surface`, 1 px `--line`, radius 12, padding 6 px. Hover only changes the border to `--key-edge`; nothing lifts or scales.
- Photo window (radius 8, a recessed inner shadow drawn over the photo, `object-position: center 65%`). In the light theme the window is still dark inside a light card.
  The photo's `brightness()` follows the level. Bottom of the window, on a dark gradient scrim: the runtime is the biggest figure ("2-4.5 h", with a small qualifier
  line above it such as "up to" when there is one; blinking modes lead with their name), then one mono line "power · percent" ("8.3 mW · 0.03%").
  Special modes show their name big and their own detail line ("Red moonlight", "10 Hz strobe", "S.O.S.", "Red beacon", "Signal · white";
  afterburning "Afterburning" over "100% · 30 W"). Text comes from `tileText()` in `src/ui/modes-list.js`, runtime from `runtimeText()`.
- Top right: slot number badge 1-4 as a printed plate (30 x 30 px, `--plate`, Plum Mono 15 px weight 600, radius 4); the issue dot sits under it.
- Tuning scale under the window (`.tile-scale`): a tick for every level 1-32, a longer one every 8, and an amber needle (`.needle`) at the current level.
  Special modes and unused slots show no needle.
- Control row (`.tile-strip`, solid `--surface-2`, 52 px): a small "Level" label (12 px, `--muted`) and the level number in Plum Mono, tabular, `--text`, 40 px from 768 px up
  (smaller on phones). Special modes show a short code instead of the number: AB, RM, SOS, STB, BCN, SIG.
- Right end of the row: up and down keys as one cluster (side by side, 88 x 44 px, divider between, outer corners radius 8, inner 0). Each button is a stable 44 x 44 hit area; only its face sinks 1 px when pressed. Up =
  next entry in the list below, down = previous. List order: (Not used, slots 2-4 only), Red
  moonlight, levels 1-32, Afterburning, S.O.S., 10 Hz strobe, Red beacon, Custom signal.
  At the first or last entry the key is disabled (no shadow, muted).
- Motion (`src/ui/render/groups.js`; the section is rebuilt on every change, so the module remembers each slot's previous look): stepping a level
  rolls the number in (old value first, swapped a frame later), slides the needle with a spring ease, fades the text, changes the photo's brightness
  and cross-fades the photo when the band changes. A tile whose mode changed kind pops in, staggered 50 ms per changed tile (up to 7). Under
  `prefers-reduced-motion: reduce` none of it runs and tiles are built straight from the new level.
- Afterburning tile: 2 px `--accent-strong` rim on the photo window, no glow.
- Not used: the window is an empty recessed well (`--well`) with a muted "Not used" and a "+"; the slot number is printed straight onto it; the strip and keys stay.
- Inline issues (from `validateConfig` by path) as a small red or amber badge on the tile; the full
  text appears in the issues strip above the footer.
- Tapping the tile body opens the **mode picker**: dialog on desktop/tablet, bottom sheet on phone.
  It is a **grid, not a list**, so the whole choice fits on one screen without scrolling (phone may
  scroll a little):
  - **Brightness levels** first: 32 square-ish cells, 8 columns on desktop/tablet (dialog about
    760 px wide), 4 columns on phone. Each cell is a tiny beam photo (the `-thumb` file of its band,
    with the same `brightness()` rule as the tiles); the level number in Plum Mono sits top-left and the
    power ("3 W", "180 mW", Plum Sans 13 px weight 600) over the tight percent ("10%", 11 px muted) bottom-left,
    each on a solid `--plate` (radius 4), 8 px from the cell edges in every cell. Both plates fit in the 79 px phone cell.
  - **Other modes** below, under a small heading: Afterburning, Red moonlight, S.O.S., 10 Hz strobe,
    Red beacon, Custom signal, and Not used (slots 2–4 only). Wider cells (4 per row desktop, 2 per
    row phone) with their photo, name (Plum Sans 13 px, weight 600), and one short detail line ("100 % · 30 W", "Distress
    pattern").
  - Unselected cells have no visible border (2 px transparent, so nothing shifts). The current choice has a 2 px
    `--accent-strong` border plus a check on an amber plate at the top right (not colour only); hover/focus show a
    `--key-edge` border. The picker fades in over 160 ms with a 4 px rise (none under reduced motion).
  - A detail bar pinned at the bottom of the picker shows the hovered/focused/current entry in full:
    "Level 21 · 10 % · 3 W". On touch it shows the current entry.
  - Arrow keys move focus within the grid (roving focus), Enter/Space chooses, Escape closes.
  - Choosing "Custom signal" reveals its controls (colour, single/double, on time, off time) under
    the grid, inside the picker; choosing anything else closes the picker.
  - Every cell has an accessible name with the full text ("Level 21, 10 %, 3 W").

Desktop and tablet: small arrows between tiles and a thin return line under the row from tile 4
back to tile 1 (as in the reference). Phone: no arrows; the badges show the order.

### Behaviour

Four equal raised-key cards in a row at 1024 px and up (2 x 2 below): a small all-caps LABEL on
top (MEMORY, LI-ION PROTECTION, BATTERY STRETCH, BOUNCE SENSOR), the current VALUE below (Hybrid /
Standard / No memory, On / Off, Keep current / Not in use / Sensitivity 85), a muted chevron at the
right. No icons. On / Off values get a 6 px mark before the text: On is an amber dot, Off a hollow
`--muted` ring, so the state is never colour only. Values come from the real config. Tapping opens
a small dialog/sheet with the choices:

- Memory: No memory / Standard / Hybrid, each with its one-line explanation.
- Li-ion protection: On / Off (Off warns "Only use protected cells").
- Battery stretch: On / Off with the runtime-versus-constant-output explanation.
- Bounce sensor: Keep current / Not in use / Set, with the sensitivity slider (Low … High, Normal marked).

### Footer

One bar (panel: `--surface`, 1 px `--line`): left, the Advanced toggle, a flat text control with a
hover face ("Advanced (vendor safety settings)", lock icon and chevron); right, the muted words "Programming takes about 19 s" (`footer.takes`;
the number is one GIF loop, which is what a run needs: step 4 asks to hold until the red light goes off in 10-20 s), a
"More" raised-key icon button (menu: Save, Share link, Download GIF, Packet details; the menu is a
raised surface with a soft shadow) and the amber Program key with a play icon.

Expanding Advanced opens a panel above the footer bar: the warning banner, then the settings
(switch timeout, thermal cutoff with °C and °F, one-cell limit, two-cell limit, PIN digits), each
"Keep current" / "Set" (plus "No limit" where it exists).

Issues strip: when there are warnings or errors, a compact list directly above the footer. An
error disables Program and the button's accessible description says why.

The programming time, More and Program sit in a sticky bottom bar (a panel with a top `--line`) at every width; the
Advanced row stays in the page flow, between two hairlines with equal space (8 px) above and below.

### Sub-page generator

Pages that exist in every language (the PIN guide, the serial reader) share `scripts/lib/subpages.mjs`: `defineSubpage({ dir,
script, en, fillers, head })` returns `renderAll`, `writeAll`, `stalePages`, `fill`, `url`, `file`. The template
`site/<dir>/index.html` is English; `fillers` fills the `<!-- name:start/end -->` blocks from `site/locales/<dir>/<code>.js`; the module
swaps the head tags, canonical and hreflang URLs and the buttons per language and writes `<lang>/<dir>/index.html`. A new page is a
small build script like `scripts/build-guide.mjs` plus an npm script. On the client, `src/ui/subpage.js` mounts the theme toggle and
language menu, and `src/ui/clipboard.js` is the shared copy helper.

### PIN guide body

Same look as the programmer page, no boxes. Sections 01 Which board, 02 How to enter a PIN, 03 PIN codes are `.g-sec` (hairline above, shared `.sec-head` numbered title from `layout.css`). Boards: two columns (stacked on phones) with a 2 px left bar that turns amber on the chosen board (the tag fills amber too), the drawing in a recessed well. The timing strip is a recessed well. PIN groups are an icon + h3 over a one-line note; each code is a row between hairlines (digits, badge, click pattern and switch dots left; question, meaning and "the light answers" right from 720 px). The sticky "Show PINs for" bar is the shared segmented key pair; its bottom hairline shows only while it is stuck (`data-stuck`, set by an IntersectionObserver in `guide.js`), so section 02's hairline is the only line when it rests. The 16 px gap in `.g-dotset` between white and red flashes is an intentional pause.

### Serial page

`/serial/` (and `/<lang>/serial/`) reads a light's serial from its flashes, using `src/core/serial-read.js` (above). It is a
sub-page built by the shared generator (`scripts/build-serial.mjs`, `npm run serial`, template `site/serial/index.html`, strings in
flat dotted keys in `locales/serial/<code>.js`, HTML pieces in `src/ui/serial-html.js`). It has the guide's chrome (topbar, language
menu, theme, footer) plus `styles/serial.css`. The body is h1 + lead, then `.g-sec` hairline sections with the shared numbered `.sec-head`: 01 How the light shows its serial, 02 Enter the digits (the tabs, a segmented key pair like the guide's board switch; the typed-digits field is a recessed well), and an unnumbered footer. No boxes. Until a translator replaces them the other language files are copies of English.
The page strings reach `t()` at runtime through `addStrings()` in `src/ui/i18n.js`.

- **Intro** (static HTML): what it is and how the light shows the serial. Then two tabs (`src/ui/tabs.js`, tablist pattern with arrow keys).
- **Read from the light**: Start opens the Program screen in serial mode (`src/ui/serial-mode.js`, see "Modes (final step)"): the
  programmer's own switch, get-ready (serial tips; `noSwitchTip` drops the extra switch tip), PIN and HOLD steps, then the tap reader as step 4 "Read" (the tap view lives in the always-dark Program screen). No GIF.
- **Tap reader** (`src/ui/serial-tap.js`; state in `src/core/serial-taps.js`, no DOM): a large tap area, a recessed well (`.serial-tap`) that flashes flat and light on every tap (`.serial-flash`); a pointer press or Space/Enter
  is one tap (key repeat ignored, Space does not scroll); Backspace or "Undo last tap" removes the last tap, "Delete last digit"
  removes the digit in progress or else the last finished one, "Start over" clears. Finished digits are raised chips; the digit in progress (`.is-pending`) is a dashed amber chip with an accessible name. Once the serial is
  confirmed the digits are laid out by round (`layoutRounds` in `src/ui/serial-rounds.js`, pure, tested): one round per row, equal columns, an amber
  underline under each digit, a label "Round n" at the row end; the digits before the first round sit on a faded lead row, right-aligned to their columns.
  Before that, the chips run in one wrapping line. A 200 ms timer settles the last digit (`digitsFromTaps(times, now)`). The status line is a polite live
  region: keep tapping, "Looks like N digits", "Done, you can stop" (plus two short beeps when sound is on), rounds don't match,
  more than 9 flashes. Progress wording: "Digits read: N, no repeat yet. Serials are usually 5-6 digits; seeing one twice takes about
  12 digits", then "Looks like a N-digit serial. About K more to be sure" (K = digits still needed: max(12, 2 x length) minus read).
- **Stop and see result** (primary button under the tap area, full width on phones, enabled from 1 digit): `session.stop()` settles
  the digit in progress and stops listening for taps; the button turns into a quiet "Keep tapping" (`resume()`, same taps).
  `stopOutcome` (`serial-taps.js`) picks the result: confirmed = the normal result; likely = the rotations titled "Not certain yet", each
  with a lookup link; no repeat and 3-12 digits = "The digits you tapped" big with Copy, a lookup link and the note that it is right
  if tapping began at the start of the serial (otherwise tap one more round); over 12 digits with no repeat (or a run over 9) =
  "taps look inconsistent, Start over"; under 3 digits = "Not enough digits yet". Back and Close keep the taps: the settled
  digits are put into the "Type what you wrote down" field and that tab is selected (`serialMode(onDigits)`, called on leaving the step).
- **Cycle starts** are passed to `findSerial` only when two or more were seen (`digitsFromTaps` already requires two recurring
  long gaps): one long gap may just be the reader pausing, and would wrongly pick the start of the serial. Without them the page
  lists the candidates. The status text is written only when it changes (live region).
- **Type what you wrote down** (`src/ui/serial-text.js`): `digitsFromText` live; ignored characters (0, letters) are listed in red and, while any is present, no status or result is shown (`readText`).
- **Result** (`src/ui/serial-result.js`, shared by both tabs): no box, a hairline above; the serial big in mono with Copy (`clipboard.js`) and "Look it up on
  Lux-RC" (`lookupUrl`, new tab, `noopener noreferrer`). With an unknown start every rotation is listed with its own link and the
  text says only the right one shows the light on Lux-RC.
- Links: "Read serial" in the programmer's header, a pointer in the guide's Programming group.
- Nothing is stored or sent; the lookup is a link the user opens.

## Program screen

Full-screen overlay (`#program`), always dark, a step-by-step flow. Each step finishes before the
next one appears. A small step indicator sits on top: 1 Switch · 2 Get ready · 3 Enter PIN ·
4 Program (on phones only the current step shows its label). Every step has Back except step 1,
which has Cancel; every step also has a close (✕) key at the top right (same as Cancel). On step 1 Next is amber even while disabled (faded) and Cancel is the plain key. Escape closes from anywhere and stops a running PIN. Steps 1–3 are a card on
a faint dot grid (CSS only, no image); step 4 is pure black. An `aria-live` region announces step
changes and the final cue, not every pulse.
Code: `src/ui/program-screen.js` (shell: open/close, wake lock, GIF URL),
`src/ui/program-steps.js` (steps 1–3 and the tailcap view), `src/ui/program-run.js` (the PIN run
and step 4), `src/ui/pin-rhythm.js` (the schedule, pure), `src/ui/beeper.js` (Web Audio).

1. **Switch**: "Which switch does your light have?" Two option cards, each with a line drawing,
   the name and one line: **Mechanical (McClicky)** (rubber cap, a click is a quick half-press) and
   **E-switch (MOFF)** (flat metal button that cuts the power while pressed, so it works inverted:
   held down at rest, a click is a quick release). The choice is stored in `localStorage` under
   `flux-rc:switch` and preselected next time; the step is still shown.
2. **Get ready**: tips as plain text with an icon (not controls): screen brightness to maximum,
   dark room, the lens flat against the screen and centred on the square, on phone-sized screens
   (below 720 px) "lay the phone flat and stand the light head-down on the square", and "Light off: nothing pressed"
   (McClicky) or "Hold the button down so the light is off" (MOFF). The "I'm ready" tap is the user
   gesture that requests the screen wake lock and unlocks audio (iOS needs this). No fullscreen:
   switching to fullscreen on that tap surprised people.
3. **Enter PIN**: the PIN large as digit groups (2 · 2 · 2), PIN choice 222 / 112 / Custom (custom
   is validated by `isValidPin` in `src/core/config.js`: d1 1–4, d2 and d3 1–8, not 4-8-8), speed
   Normal / Slow, a Sound switch (on by default, `flux-rc:sound`), a tip for reverse clickies and the
   hint that a PIN just changed in Advanced only applies after this programming. **Start** runs the
   PIN metronome: a 3-2-1 count-in with a low beep each second, then one pulse per click: a big circle
   lights up, the action word shows (PRESS for McClicky, RELEASE for MOFF), a short high beep plays
   and Android vibrates. Progress shows digit and click. Between digits the circle dims and the word is "WAIT"; after
   the last digit "WAIT" again with "PIN entered. Next: …". At the final cue (long beep) step 3
   **holds**: the circle becomes a solid ring whose fill drains as a countdown, the big word reads
   "ON · KEEP IT ON" (McClicky) or "RELEASE · LEAVE IT" (MOFF), and below it "Flashing starts in
   2 s". Exactly at the planned GIF start the screen moves to step 4. **Stop** aborts (also during
   the hold). A **rhythm timeline** (`src/ui/rhythm-timeline.js`, pieces from `timelineSegments` in
   `pin-rhythm.js`) shows the whole run as a strip, like the timing diagram in the Lux-RC manual:
   count-in dots, clicks as raised blocks as wide as their on-time, gaps as empty space, and one long
   block "ON · keep it on" / "Release · leave it" up to the GIF start. It is a preview on the setup
   screen (redrawn when the PIN or speed changes) and gets a playhead on the run's clock during the
   run: passed pieces dim, the current one is highlighted, and during the final wait the long block
   is outlined as next. With reduced motion the playhead jumps from piece to piece and the hold ring
   empties once a second. The drawing is `aria-hidden`; a screen-reader sentence describes it. Users follow the beeps, not the light:
   it may not flash during the clicks. With reduced motion the circle changes colour only (no scale
   or glow). Under the buttons a small link "PIN not working? Try the tailcap method" opens the
   **tailcap view** (for an electronic button on the driver, battery always connected): unscrew the
   tailcap a little and wait, press and hold the button, screw the tailcap back on while holding, a
   dim red light means programming mode; one big button "Dim red light is on" starts step 4 at once.
4. **Program**: the GIF centred at 300 × 300 CSS px (shrinks on small viewports), the final cue
   above it in dim text, and below it (never covering it) "Dim red light? Keep holding the light on
   the square." with "I see the red light" and "No red light, try again" (back to step 3, or to the
   tailcap view on that path). After "I see the red light": "Keep holding until the red light goes
   off (10–20 s)" with "It went off: done" (success view: "Programmed. Switch the light off and on to
   try your modes." and Close) and "Still red" (troubleshooting: brightness, closer, darker, a
   second attempt is sometimes needed; Try again goes back to step 3).

### Modes (final step)

`screen.open(program, config, mode)` runs switch, get ready, PIN and the PIN run, then the final view. With no `mode` that is
programming (the flashing square, success, still red). A caller can pass `mode = { finalStep, views, stepKeys, readyTitle, readyTips }`:
`finalStep(ctx, options)` replaces the flashing-square view (it renders as step `stepKeys.length`); `views` adds named views it can
`ctx.go()` to; `stepKeys` renames the progress labels; `readyTitle` / `readyTips` replace the get-ready heading and screen tips
(the switch tip stays). `program` may be `null` when the final view needs no GIF; the wake lock is held in every mode. The serial
reader page uses this ("Serial page").

### PIN timing

The light waits only about 5–6 s in programming mode, and the signal loops every ~19 s starting
with 3 s of green lead, so the GIF must start at frame 0 right after the light enters programming
mode. A fresh blob URL restarts the GIF at frame 0; it is assigned `GIF_START_DELAY_MS` (2.3 s) after
the final cue: a 2 s breather, counted down by the hold on step 3 ("Flashing starts in 2 s"), plus
300 ms to react and for the driver to boot. Step 4 mounts at that moment on the run's clock and
assigns the blob URL immediately. Keep it under about 3 s so the lead starts well inside
the light's wait. Beeps are scheduled on the AudioContext clock and the visuals and the GIF start read
the same clock (or `performance.now()` when sound is off or unavailable). On the audio clock the
visuals and the GIF start are shifted by `AudioContext.outputLatency` (when 0–500 ms), so they match
what is heard over Bluetooth. Start waits up to 500 ms for audio to resume; if sound is on but audio
does not run, step 3 says "Sound isn't available. Follow the circle instead." and the run continues.
A run never continues with a broken rhythm: if the audio clock stops or the page is hidden it
returns to the PIN setup with "Interrupted. Start again when you're ready.", and if any event is
shown more than 150 ms late (`isTooLate` in `pin-rhythm.js`) with "Timing slipped. Start again."
Once the hold has begun, a stopped audio clock no longer aborts: the light may already be in
programming mode, so a plain timer moves on to step 4 at most 200 ms after the planned GIF start
(still well inside the light's 5–6 s wait). A hidden page, Stop and Escape still abort during the
hold, and then no GIF starts.
Timing (manual limits in brackets):

| | Normal | Slow | Limit |
|--|--|--|--|
| Click on-time | 200 ms | 300 ms | 64–499 ms |
| Off between clicks of a digit | 250 ms | 300 ms | ≤ 300 ms (≥ 500 ms is a digit gap) |
| Off between digits | 1000 ms | 1150 ms | 500–1250 ms (longer wipes the digits) |
| Wait after the last digit | 1000 ms | 1000 ms | about 1 s |

## Presets and saved configs

- **Presets** dialog ("From the light makers"): only the vendor presets; each card is one button (`Load preset {name}`). Loading
  replaces the config with an Undo toast.
- **Saved** dialog: list from `localStorage` (name, date), Load, Rename, Delete with confirm,
  "Save current". Long names truncate with an ellipsis. Empty state: "Nothing saved yet".
- **Share link**: opens a dialog (and tries to copy at once): the link in a read-only field with a Copy button, then below it the
  QR code of the link and "Scan to open this setup on your phone". The QR is an inline SVG (`src/ui/qr-svg.js`, encoder in
  `docs/qr.md`) with a 4-module quiet zone, black on its own white plate in both themes, 164 px (4 px per module). The link is a URL with `#s=` + the 22-character short code (`docs/config-model.md`);
  older `#c=` + base64url JSON links still open. Both load the config through `normalizeConfig`; a bad link shows "This link could not be read". If the clipboard is blocked the
  link stays selectable in the field for a manual copy.
- **Print card** (button in the Share dialog): builds a card (`src/ui/print-card.js`), appends it to the body, calls
  `window.print()` and removes it on `afterprint`. `styles/print.css` hides everything else on the page and prints black on
  white in any theme, A4 and Letter, one page: wordmark and date, each enabled group (cell type) with its modes in order
  (number, name, "% · W", the runtime text of the cell chosen on the page; blinking modes by name only), memory, protection,
  stretch, advanced settings that are not "keep", then the QR with its hint and the link text. An "Include PIN" checkbox
  (off by default, shown only when a PIN is set) adds the PIN line. Unticked, the card's link and QR are made from a copy with the PIN set to "keep" and default digits
  (`cardSource` in `src/ui/share-dialog.js`), because the short code stores digits even for "keep"; the dialog's own link
  and QR still carry the whole config.
- **Programmed on this device** (Saved dialog, below the saved list): when the Program screen reaches its success view
  (the user confirmed the red went off; not when it is aborted or still red) the config is stored in `flux-rc:history` as
  `{ at, config }`, newest first, at most 10, skipped when identical to the newest (`src/ui/history-store.js`). Each row shows
  date and time in the page language, a one-line summary ("One cell: 6, 14, 21, 28 · Two cells: ...") and Load (with the Undo
  toast). With no entries the section is hidden.
- If `localStorage` is unavailable, Saved explains it and everything else keeps working.

### Rhythm preview

Choosing S.O.S., the strobe, the beacon or a custom signal keeps the picker open and shows a
"Preview the rhythm" block above Done (`src/ui/rhythm-preview.js`; timing in `src/core/rhythm.js`).

- **Timeline, always:** one cycle drawn as amber flashes on a recessed bar, like a bar code, with a
  scale (0 to cycle length, a minor tick per second for cycles of 2 s or more). The drawing is
  `aria-hidden`; a sentence in screen-reader text describes the same cycle.
- **Live swatch, only on request:** a 40 x 40 px swatch (red, or warm white `#ffe6b8`; never larger
  than about 48 px, never full screen) blinks in real time from `requestAnimationFrame`. It starts
  only when the user presses "Show it blinking" and ends with "Stop", after 3 cycles (at least 8 s
  and at most 30 s on screen), when the dialog closes, when the tab is hidden, or if the program
  screen is open. It is not the programming square: no black field, no full-screen white.
- **Photosensitivity:** a rhythm with more than 3 flashes starting inside any 1 s window (strobe,
  64 ms on + 32 ms off, 64 ms on + 250 ms off, double flashes that exceed it) never runs at real
  speed. Its button reads "Show it blinking, slowed down" and runs at 1/10 speed, labelled
  "Slowed down to 1/10 speed". With `prefers-reduced-motion: reduce` there is no live swatch and no
  button: timeline and a note only.
- **Timing sources:** custom signal: on 64 or 250 ms, off 32, 250, 1000 or 3000 ms, "double" sends
  each flash twice. Red beacon = red, double, 64 ms on, 3 s off. 10 Hz strobe = white, single, 64 ms
  on, 32 ms off. S.O.S. is the standard S.O.S. rhythm of the US Coast Guard pattern in
  46 CFR 161.013-7: short flash 1/3 s, long flash 1 s, dark 1/3 s between flashes, 2 s between
  letters, 3 s between signals (cycle 14 s). Whether the light's firmware matches it exactly is not
  published.
- **Assumption:** the dark gap inside a double flash is not documented; the preview uses a gap equal
  to the on time (`doubleFlashGap` in `src/core/rhythm.js`). Change it there if it is ever measured.

### Serial reader

`src/core/serial-read.js` reads a light's serial from its flashes: tapped along (`digitsFromTaps`)
or typed (`digitsFromText`), then `findSerial` and `lookupUrl`. Pure, no DOM, no timers.

- **What is known:** each digit is 1-9 flashes (no zero), a pause separates digits, the serial
  repeats. **Unknown:** the real flash and gap timings, and whether the pause between cycles is
  longer than between digits. Nothing is hard-coded except one weak prior (below).
- **Gap classes are learned from the taps:** sort the gaps by log(ms) and cut wherever the jump to
  the next is at least x1.4 (+-25 % tap jitter spreads one class over x1.67). Classes, shortest
  first: flash, digit, long. Long gaps count as cycle gaps only if at least two of them, between taps,
  recur at one fixed digit spacing of 3-12; otherwise they are plain digit gaps. The silence after
  the last tap never counts: one reader pause plus that silence would look like two cycle starts. One lone very short gap (a double tap) is
  set aside. With one class only, a prior decides: median under 700 ms is flash, else digit (so
  a start of single flashes works). `nowMs` settles the last digit once the silence passes the
  midpoint between the longest flash gap and the shortest digit gap.
- **First run is kept:** the reader may join mid-digit (or at the start of the serial), so no run is dropped. A run over 9 is
  `tooMany`. `digitsFromTaps(..., { settle: true })` counts the digit in progress as done (used by Stop).
- **Partial first digit:** the first run can only be equal to or smaller than the true digit (its start was missed). `findSerial`
  takes digit[0] as digit[p] when the stream repeats with period p except that digit[0] < digit[p] (only there). With just 2 digits
  of overlap (the weak "likely" case) this is not applied, so chance matches stay rare.
- **findSerial:** shortest period of 3-12 that fits. Confirmed needs two full matching cycles and at least 12 digits read (a serial with an internal
  repeat, 12312345, looks like 123 after 6 digits; "likely" may show earlier, with `candidates` and `more`, the digits still needed);
  with 3+ cycles a per-position majority vote tolerates one wrong digit per three cycles. A stream
  of one repeated digit never confirms. `cycleStarts` (digits after a cycle gap) pick which rotation
  is the serial; without them `serial` is null and `candidates` lists the distinct rotations.
  Mismatch is reported from 10 digits on, so a serial of 9+ digits may read as mismatch until
  enough has been read. A serial that repeats inside itself (123123) reads as its short form.
- **Measured (simulated, seeded):** 500/500 random serials of 3-8 digits, flash 250-600 ms, digit
  gap at least 2.5x the flash gap, +-25 % jitter, 2 to 3 cycles: right candidate set, and no wrong
  serial from cycle gaps. Needs a clear flash/digit ratio; at about x1.5 jittered classes overlap.

## Accessibility

Tap targets at least 44 px, visible amber focus ring, labels on every control, dialogs with
`role="dialog"`, focus moved in and restored on close, Escape closes. Respect
`prefers-reduced-motion`. Tile photos are decorative (`alt=""`); the tile's accessible name is its
text ("Mode 2: level 19, 4.6 %, 1.4 W").

## Runtime estimate

A rough battery time per brightness mode, so people can pick levels knowing about how long a cell lasts.
Core: `src/core/runtime.js` (`estimateRuntime`, `roundRuntime`; tests in `test/runtime.test.js`). Words:
`src/ui/runtime-text.js`. The cell choice lives in `src/ui/cell-pref.js`: browser prefs
(`flux-rc:cell:<single|dual-li-ion|dual-cr123a>`, `flux-rc:mah:<same>`), never in the config, so share links,
saved setups and the programming signal do not change.

**Model.** energy = capacity (mAh) x nominal voltage x cells. Nominal: Li-ion 3.6 V, CR123A 3.0 V; two cells
in series double the voltage and keep the capacity. Power = the level's listed watts (protocol.md section 5),
taken as battery input power (an inference: the 371D datasheet limits input current to about 5 A, and
17 W is about 3.5 V x 5 A), +-15 % because the driver regulates current, so real watts follow LED forward
voltage and temperature. Efficiency figures are not published, so there is no separate efficiency term.

- minHours = energy x usable-low x load-low / (watts x 1.15); maxHours = energy x usable-high x load-high / (watts x 0.85).
- Usable share of rated capacity: 0.80 to 0.95 (cells rarely reach the rated figure; the driver cuts at
  2.8 V per cell and battery stretch dims a nearly empty cell, with no published curve). A guess.
- High-current derate, Li-ion, by C-rate (amps / rated amp-hours): best case 1 - 0.02 x C (floor 0.85; a Samsung
  30Q keeps about 97 % at 5 A, 1.7 C), worst case 1 - 0.10 x C (floor 0.60). Guesses, anchored on that one point.
- CR123A: about 1500 mAh at low drain, much less at high drain; continuous limit about 1.5 A. Share kept
  runs from 1 at no load to 0.65 (best) / 0.35 (worst) at 1.5 A. Guesses.
- Typical quality cells (the user can override mAh, 100 to 20000): 18350 1100, 18500 1600, 18650 3000, 21700 4500, CR123A 1500.
- Rounded so it does not look exact: minutes under 2 h (steps of 5, or 10 above an hour), hours up to the point where the middle of the
  range reaches 48 h (steps of 0.5 under 5 h, else 1), then days (0.5, 1, or 7 from 28 days). The low end rounds
  down and the high end up. The tile shows "about 2-4.5 h", or one number when both ends round to the same value.

**Where it declines to give a range.**
- `tooLow`: listed power under 20 mW (levels 1-8). The driver's own drain dominates and is unknown; the tile says
  "days to weeks".
- `blinking`: S.O.S., strobe, beacon, custom signal. Average power depends on the duty cycle and is not published; nothing is shown.
  Red moonlight has no published power either (`unknownPower`); nothing is shown.
- `cellLimit`: two CR123A above 1.5 A, that is above about 9 W: level 26 and up and afterburning (the light itself limits
  CR123A output to 8.8 W, which is why the picker warns). The tile says "over cell limit".
- `heatLimited`: above 5 W (level 23 and up). Rule of thumb, not a datasheet figure: how many watts a body can shed
  is not published. The light dims at its cutoff temperature, so the full-power time is a ceiling and the tile
  reads "up to ...". The threshold is the same for one and two cells because it is about body heat, not the battery.
- One cell is capped at about 17 W (level 28) by the 5 A input limit, so levels 29-32 and afterburning on one cell
  are estimated at 17 W and flagged `capped`.
- `upperBound`: 20 to 100 mW (levels 9-12). Standby drain is unknown, so the number is a
  best case and the tile reads "up to ...".

**UI.** A quiet third line on each tile plate (`.tile-runtime`, 12/16, `--photo-muted`) with the short text. Above
each group's tiles: "Runtime on" and a select (18350 / 18500 / 18650 / 21700 / Custom mAh; the dual group with
CR123A offers CR123A / Custom mAh), a recessed mAh field (up to 5 digits, error text when outside 100-20000, and
no runtime lines until fixed) and an info button that shows the note under the row. The mode picker's detail bar
and the cells' accessible names add the longer sentence ("Level 21 · 10 % · 3 W · About 2-4.5 h on 18650"); the
tile's accessible name gets it too. Changing the choice re-renders the groups via `store.replace(store.get())`:
the config is untouched.

**Ignored on purpose** (the note says so): heat, cell age and internal resistance, LED variant and tint, the
temperature of the day, and standby drain.

**Sources.** Lux-RC 371D datasheet, https://lux-rc.com/data/files/pdf/LUXRC-371D-R1-EN.pdf (constant-current boost,
input current limit about 5 A, 2.8 V per-cell low-voltage cut, battery stretch, thermal regulation); Cell capacities are typical
quality-cell figures; the 30Q point (about 97 % kept at 5 A) is a Samsung 30Q figure from the research notes, not re-checked here.

**Unknown.** Converter efficiency; the battery-stretch curve; sustained watts per body; standby drain at the lowest
levels; real capacity at high current for most cells; moonlight and blinking average power.

## States to check

Widths 375, 768 and 1440. Both groups off; one group off; only slot 1 used; all slots used; an
afterburning tile; a custom signal tile; an error (custom signal 250 ms on + 32 ms off) disabling
Program; Advanced open; mode picker open; Saved empty and with a very long name; Program screen
(both steps); no `localStorage`; runtime lines with a custom mAh that is empty, invalid or at its largest.

## Wording (checked against the original programmer)

The exact text of every string lives in `locales/en.js`, the source of truth; code asks for it by
key with `t()` (`src/ui/i18n.js`), and `locales/README.md` explains translating. The table below is
the guidance behind those strings, not a copy of them: when you change wording, change
`locales/en.js` and keep to these rules.

Use the original's terms so people who know lux-rc recognise every setting:

| Setting | Name in flux-rc | Notes to show |
|---------|-----------------|---------------|
| Field 14 | **Bounce sensor** (not "tap sensor") | Options: Keep current, Not in use ("The bounce switch is not active"), Set sensitivity (Low 50 … High 100, Normal about 85). |
| One-cell group | One cell | "The 371D light engine limits the peak battery current to about 5 A, so one-cell output is normally capped at 17 W (level 28). Vendors can change this." |
| Two-cell group | Two cells in series | "Higher levels draw more current. Make sure your cells can deliver it; too much current can make a cell fail or catch fire." |
| Field 11 | One-cell output limit | Levels 29–31: "Overboost: these levels may not run stable." Factory default 28. |
| Field 12 | Two-cell output limit | No limit: "All modes allowed with two cells, including afterburning." |
| Field 10 | Thermal cutoff | No limit: "The light engine can reach 120 °C, which is extremely dangerous for any lithium cell." Say "light engine", not "driver". |
| Field 13 | Programming PIN | The PIN entered with a clicky switch before programming. Keep current = "Leave the PIN as it is". |
| Battery stretch | Battery stretch | On: "Greatly extends runtime and battery life." Off: "Shorter runtime, but constant output." |
| Li-ion protection | Lithium-ion protection | Off: "Use this only with protected cells." |
| S.O.S. | S.O.S. | In the picker: "Distress pattern per 46 CFR 161.013-7." |
| Custom signal | Custom signal | Red or white, single or ×2, on 64 ms or 1/4 s, off 32 ms, 1/4 s, 1 s or 3 s. |

Program screen wording:

- Switch names: "Mechanical (McClicky)" and "E-switch (MOFF)". Action words: PRESS and RELEASE.
  Final cues: "Switch on and leave it on" and "Release and leave it".
- After the red light: "Keep holding until the red light goes off (10–20 s)". If it stays red: a
  second attempt is sometimes needed.
- Tips (plain text with icons, not controls): screen brightness at maximum; daylight or bright
  room light can overexpose the sensor, so find a dark room; hold the light right against the
  screen.

## Performance

The page must feel instant on a phone on a mobile network. No build step, so:

- `<link rel="modulepreload">` in `index.html` for every module the page imports at startup, so
  they download in parallel instead of one import level at a time.
- `<link rel="preload" as="font" type="font/woff2" crossorigin>` for both font files.
- Tile `<img>`: explicit `width`/`height` (no layout shift), `decoding="async"`, and
  `fetchpriority="high"` only for the first group's four tiles. The mode picker uses the
  `beam-*-thumb.webp` files (96 px wide), not the full tiles.
- No work on the main thread at startup beyond rendering the current config; build the GIF only
  when it is needed (Program, Download GIF, Packet details, loop time may use frame durations
  without building the GIF bytes).

## Offline

Someone at a campsite with no signal must be able to open a page they visited before and program
their light. `sw.js` (scope `/`) does it; `src/ui/app.js` registers it after the first render and the
load event, never on `file:`, and a failed registration only logs a warning.

- Network first for every same-origin GET, so an online visitor runs exactly what the server has,
  with the same HTTP caching as without the worker (`_headers`). The cache is only the fallback: when
  the network fails, or a page takes longer than 3 s and the cache has a copy. Other files never switch on a timer, only on a network
  failure, so one page load cannot mix cached modules with newer ones. A failed cache write is logged and ignored.
  Every good response refreshes the cache.
- Cross-origin requests (the Cloudflare analytics beacon) and non-GET requests are not touched. The
  boot guard in `index.html` ignores failed scripts from other origins, so a beacon that cannot load
  offline does not show the "couldn't load" message.
- Install precaches the app shell (`PRECACHE` in `sw.js`): every language page and guide page, the
  modules, styles, locales, fonts, mode thumbnails, battery images and icons. Full-size beam images
  are cached on first use. `test/offline.test.js` fails when a file the pages load is missing from
  the list or a listed file does not exist.
- One cache, `flux-rc-<VERSION>`. Activate deletes older `flux-rc-` caches. The new worker takes over
  at once (`skipWaiting`, `clients.claim`): it never serves the cache while the network answers, so
  this cannot mix versions in an online page, and a fixed `sw.js` reaches visitors on the next load.
  Bump `VERSION` when the list changes shape; other deploys refresh the cache by themselves.
- `_headers` serves `sw.js` and the manifest with `Cache-Control: no-cache`.
- `manifest.webmanifest` lets the page be added to the home screen. Its icons come from the favicon
  mark: `npm run icons` (`scripts/build-icons.mjs`) writes `assets/icon-*.png`.
