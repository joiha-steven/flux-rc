# Changelog

What changed on https://flux-rc.stevensdesk.com/, newest first. Dates are when the change went live.
The full history is in the git log.

## 2026-12-11

### Added
- Serial reader page (`/serial/`, in all nine languages): read the serial number of a Lux-RC light from its flashes.
  Either tap along while the light blinks the digits (the page walks you through the PIN first, then tells you when
  it has seen the serial twice), or type the digits you wrote down. It shows the serial with a Copy key and a link
  to look it up on Lux-RC; when the start of the serial is unknown it lists every possible start. Nothing is stored
  or sent. Linked from "Read serial" above the modes and from the PIN guide.
- Typed digits: if you wrote each round as a group (31125 31125), the page uses that to know where the serial starts.

### Changed
- New look in both finishes: graphite with a fine dot texture in dark, warm beige in light, with a 3-step strip under the header and numbered sections.
  "PIN help" and "Read serial" are now plain links in the header. Mode tiles show the runtime first, then power and percent, with a tuning scale and
  a "Level" readout; stepping a level animates the number, the needle and the photo (not with reduced motion). Templates sit in one recessed housing with a
  brightness preview for each mode. The unused cell group collapses to one line, and the footer says how long programming takes.
- Serial reader: the digits are laid out by round (one round per row, with the repeat underlined), the tap area flashes on each tap, and the result has no box.
- Serial reader: a repeat now needs at least three digits coming back. Two recurring digits are common in real serials (123412), so tapping 1 2 3 4 1 2 and stopping now shows 123412, not a 4-digit guess.
- Serial reader: a "Stop and see result" key shows an answer whenever you want. One round tapped from the start of the serial
  gives "the digits you tapped" with a lookup link; a repeat that is not yet certain lists the possible starts. The page also
  says how many digits it has read and about how many more it needs, and keeps your digits (in the typed tab) when you go back or close.

## 2026-12-10

### Added
- Runtime estimate on each brightness mode: a short "about 2-4.5 h" line on the tile and in the mode picker, for the
  cell you pick above the tiles (18350, 18500, 18650, 21700, CR123A or your own mAh, remembered in this browser only).
  It is a range, not a promise: Lux-RC does not publish the driver's efficiency, high levels say "up to" because heat
  dims the light, the lowest levels say "days to weeks", and blinking modes show nothing. The model and its sources
  are in `docs/design.md`.
- Rhythm preview in the mode picker for S.O.S., the strobe, the beacon and custom signals: a timeline of one cycle,
  and a small swatch that blinks in real time on request. Fast rhythms only run slowed down to 1/10 speed, and
  nothing blinks if your device asks for less motion.
- Share link dialog: a QR code of the link (scan it to open the setup on a phone), a Copy key and Print card. The card
  is a one-page printout of the setup (modes with power and runtime, behaviour, advanced settings, the QR). The PIN is
  left off the card, its QR and its link unless you tick "Include PIN".
- Saved dialog: "Programmed on this device" lists the last 10 setups that were programmed successfully, with a Load
  key. Kept in this browser only.
- Works offline: a page you opened before (any language, and the PIN guide) still loads and programs your light with
  no signal. Online you always get the latest version. The page can be added to the home screen with its own icon.
- MIT License for the code, and a README written for people, with new screenshots.

### Changed
- Share links are much shorter (about 60 characters instead of about 860); older links still open.
- Top of the page regrouped by job: the topbar keeps only the language and theme keys and a PIN help
  link (a globe marks the language key). Presets and Saved left the topbar: a "Start from a template"
  block above the modes holds the six quick templates, a hint line, and links to the light makers'
  presets and to your saved setups (with their count). The presets dialog lists only the makers'
  presets; tap a card to load it.
- The bar with the Program key stays at the bottom of the screen at every width, desktop included.
  Its time label now says how long one round of flashing takes.
- The battery group switch reads "Own modes", so it says what it does before you flip it.
- Program dialog: Next is clearly the main key, and every step has a close key.
- Wider content column from 1440 px, so the mode tiles are larger.
- Phones: the PIN help link sits at the end of the intro line instead of a row of its own.
- Translations in all nine languages reviewed for natural, native wording; new strings translated.
- New link preview image (`og.jpg`) showing the current page.

### Fixed
- The bottom bar grows instead of spilling over when its label wraps on small phones (German, Spanish at 320 px).
- Mode names on tiles (Afterburning, Moonlight, and long Russian names) no longer split mid-word on phones and tablets.
- Mode picker: changing a custom signal's colour or timing now updates the line that describes it.

## 2026-10-31

### Added
- PIN guide page (`/guide/`, and one per language): every Lux-RC 371 v1 and v2 PIN, how to enter one
  with the tail switch, and what the light flashes back. Linked from the topbar and the PIN step.

### Changed
- README screenshots and the link preview image (`og.jpg`) retaken from the current page.
- Docs brought up to date: nine languages, the start-up sequence, the header, glossary terms.

## 2026-10-30

### Added
- Intro line at the top: which custom flashlights the page is for (Lux-RC 371D, 371 v2.0 and
  372 v2.0 light engines, such as the Oveready TorchLAB BOSS 35/70, Future BOSS and Lux-RC Minion).
  The page title, description and link previews name them too.
- Get ready step: the lens goes flat on the screen, centred on the square. On phone-sized screens, a
  tip to lay the phone flat and stand the light head-down on the square.

### Changed
- Phone layout of the topbar: language and theme as one pair beside the wordmark, the intro line at
  full width, Presets and Saved as labelled keys instead of bare icons. The language menu stays on screen.
- About text: not affiliated with Oveready either.

### Fixed
- Safari: switching to any language other than English showed "flux-rc couldn't load".
- A page that starts slowly is no longer replaced by the "couldn't load" message; the message now sits
  above the page and goes away once it has loaded.
- Cloudflare preview builds for branches other than `main` failed before they started.

## 2026-10-25

### Added
- Languages: Vietnamese, German, Japanese and Simplified Chinese, then Russian, Traditional Chinese,
  Korean and Spanish (nine in all), each on its own URL. `/` follows the browser's language.
- Camp, Simple and Power quick presets (six in all).
- Light theme. The page follows the browser's setting until the theme button is pressed.
- Search and sharing: sitemap, robots.txt, link preview image and structured data.

### Changed
- Moved from GitHub Pages to Cloudflare at flux-rc.stevensdesk.com (the old address redirects).
- The PIN rhythm is shown as a timeline, and the final cue is a hold with a countdown.
- New look: raised keys, recessed windows and tile strips. Tiles lead with the power (8.3 mW, 17 W).
- English wording: clearer Program steps and consistent terms.

## 2026-10-24

### Added
- First release. Four modes each for one cell and two cells, picked from a grid of every level with
  its brightness and power; behaviour and advanced settings; vendor and quick presets; saved setups
  and share links.
- Step-by-step programming with a beeping PIN rhythm guide for McClicky and MOFF switches, and the
  tailcap method for button-port e-switches.
- The flashing square reproduces the original Lux-RC NXS R1 programmer's GIFs byte for byte
  (checked against ten recordings).
