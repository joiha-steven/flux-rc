# Map

Static site, no build step. Deployed folder is `site/`; everything else is repo tooling.

## Commands

- `npm test` (alias `npm run check`): all tests, prints verdict + failing tests only. `npm run test:verbose` for the full log.
- `npm run serve`: serves `site/` on :8080. Headless Chrome needs `--mute-audio` (the page beeps the PIN rhythm).
- `npm run pages` / `guide` / `serial` / `icons`: regenerate language pages, PIN guide pages, serial pages, icons. Commit the output.

## Repo root

| Path | What |
|------|------|
| `docs/protocol.md` | optical protocol, field meanings, fixed by recordings |
| `docs/config-model.md` | the config object |
| `docs/design.md`, `design-reference.jpg` | UI rules, tokens, visual reference |
| `docs/qr.md`, `art-prompts.md`, `screenshots/` | QR notes, artwork prompts, README images |
| `scripts/` | page generators (`build-*.mjs`, `lib/`), `check.mjs`, QR helpers |
| `test/` | `node --test` suites; `test/fixtures/` = recorded GIFs, never edit |
| `wrangler.jsonc` | Cloudflare static-assets deploy of `site/` |
| `404.html` | redirect for the old GitHub Pages address only; not deployed |

## `site/`

| Path | What |
|------|------|
| `index.html`, `sw.js`, `manifest.webmanifest`, `_headers` | entry page, offline service worker, cache headers |
| `src/core/` | pure logic, no DOM: `config`, `fields`, `modes`, `levels`, `protocol`, `gif` (encoder), `program`, `rhythm`, `runtime`, `qr`, `serial-*`, `share-code`, `validate` |
| `src/data/` | `presets`, `quick-presets` (templates), `pins` |
| `src/ui/` | DOM code: `app.js` and `boot.js` entry, `render/` (page sections), `program-*` (Program screen), `guide*`, `serial-*`, `i18n.js`, `history-store.js`, `print-card.js` |
| `styles/` | `tokens.css` colours, `layout`, `frame`, `tiles`, `controls`, `overlays`, `program`, `guide`, `serial`, `print` |
| `locales/` | `en.js` is the source of all UI text; other languages beside it; `guide/`, `serial/` for those pages |
| `guide/`, `serial/` | PIN guide (English, template) and serial reader pages |
| `vi/ de/ ja/ zh/ zh-hant/ ru/ ko/ es/` | generated language pages: never edit by hand |
| `assets/` | optimised images (`assets/raw/` is git-ignored) |

## Where to start

- Protocol or encoder bug: `docs/protocol.md`, `src/core/protocol.js`, `src/core/gif.js`, `test/core.test.js`.
- UI text: `site/locales/en.js`, then `npm run pages`.
- Page layout or look: `docs/design.md`, `site/styles/`, `site/src/ui/render/`.
