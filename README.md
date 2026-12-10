# flux-rc

[![Live site](https://img.shields.io/badge/live-flux--rc.stevensdesk.com-eba43b?style=flat-square)](https://flux-rc.stevensdesk.com/)
[![License: MIT](https://img.shields.io/badge/license-MIT-20211f?style=flat-square)](LICENSE)
![Dependencies: none](https://img.shields.io/badge/dependencies-none-20211f?style=flat-square)
![No build step](https://img.shields.io/badge/build_step-none-20211f?style=flat-square)
![Languages: 9](https://img.shields.io/badge/languages-9-20211f?style=flat-square)
![No cookies](https://img.shields.io/badge/cookies-none-20211f?style=flat-square)

A web page that programs Lux-RC flashlights. You set up the modes on screen, hold the light against the screen, and a flashing square does the rest.

**https://flux-rc.stevensdesk.com/**

It works with lights that have a Lux-RC 371D, 371 v2.0 or 372 v2.0 light engine, like the Oveready TorchLAB BOSS 35/70, the Future BOSS and the Lux-RC Minion. It sends the same signal as Lux-RC's own NXS R1 web programmer, and I laid parts of the page out like theirs so it feels familiar.

This is a fan project. It is not affiliated with, endorsed by or connected to Lux-RC or Oveready. It is non-commercial. Use it at your own risk: I take no responsibility for any light, battery or other damage.

![flux-rc on a desktop in the dark theme and on a phone in the light theme](docs/screenshots/hero.jpg)

## How you use it

1. Optionally start from a template (Everyday, Tactical, Gentle, Camp, Simple or Power), or load one of the makers' presets or a setup you saved earlier.
2. Pick the modes for one cell and, if you want, for two cells. The picker shows every level with its brightness, power and a rough runtime for the cell you chose. For S.O.S., strobe, beacon and custom signals you can preview the rhythm first.
3. Change behaviour options if you like: memory, Li-ion protection, battery stretch, bounce sensor.
4. Press Program and say which switch the light has: a McClicky, or a MOFF e-switch.
5. Put the light into programming mode. With a PIN, the page beeps a rhythm and shows the clicks on a timeline. With a button-port e-switch you can use the tailcap method instead.
6. After the last cue the page counts down 2 seconds, then the square starts flashing. Hold the lens flat on it, screen at full brightness, ideally in a dark room. The light glows a dim red while it reads; keep holding until the red goes off, usually 10 to 20 seconds.

Want to know the light's serial number? The [serial reader](https://flux-rc.stevensdesk.com/serial/) counts the flashes with you (or reads the digits you typed) and links to the Lux-RC serial check.

Stuck on the PIN? The [PIN guide](https://flux-rc.stevensdesk.com/guide/) covers the PINs for the 371 v1 and v2 boards and what to do when the light does not respond.

![Three phones: the page with a runtime line on each brightness tile, the mode picker with the S.O.S. rhythm preview, and the share dialog with a QR code](docs/screenshots/phone.jpg)

## What it can do

- Four modes for one 3.7 V Li-ion cell and four for two cells in series (or 2 x CR123A).
- Six quick templates, plus the presets from the original page.
- Memory, Li-ion protection, battery stretch and bounce sensor. The vendor safety settings (thermal limit, output limits, PIN, switch timeout) are there too and default to "keep what the light has".
- A runtime estimate for each brightness level on 18350, 18500, 18650, 21700, CR123A or your own mAh. It is a range, not a promise: Lux-RC does not publish the driver's efficiency, and heat dims the light at high power. How it is worked out, and from which sources, is in [docs/design.md](docs/design.md) under "Runtime estimate".
- A rhythm preview for the blinking modes. Fast rhythms like the 10 Hz strobe only play slowed down, and nothing blinks if your device asks for less motion.
- Saved setups, and short share links with a QR code: set things up on a computer, scan with your phone.
- A printable card of your setup with its QR code, to keep with the light. The PIN stays off it unless you tick the box.
- A serial reader: tap along with the light's serial flashes (or type the digits), get the serial and a Lux-RC lookup link. Nothing is stored or sent.
- A list of the setups you programmed on this device, so you can check what is on your light.
- Works offline once you have opened it, and can be added to your phone's home screen.
- Nine languages, each on its own URL: English, Vietnamese, German, Japanese, Simplified and Traditional Chinese, Russian, Korean and Spanish.
- Dark and light themes. It follows the browser until you press the theme button.

![The share dialog with a QR code on a desktop in the light theme, and the red beacon rhythm preview in the mode picker on a phone in the dark theme](docs/screenshots/features.jpg)

![The PIN guide page in the light theme](docs/screenshots/guide.jpg)

![The page in Vietnamese, German, Japanese and Chinese](docs/screenshots/languages.jpg)

It is one static page. No account, no server code, no cookies. Your current setup, saved setups, programming history, cell size, language, theme and switch type are kept in the browser's local storage and go nowhere. [CHANGELOG.md](CHANGELOG.md) lists what changed and when.

## Run it locally

```bash
npm run serve
```

This serves the `site/` folder. Open http://localhost:8080. Any static file server works if it serves `site/`, but the page has to be served over HTTP because it uses ES modules, so `file://` will not do.

## Test

```bash
npm test
```

This uses Node's built-in test runner (Node 20 or newer). There is nothing to install.

## Deploy

Every push to `main` is published by Cloudflare as Workers static assets (project `flux-rc-stevensdesk-com`). There is no build step: `wrangler.jsonc` uploads the `site/` folder as it is, and `site/_headers` sets caching. HTML revalidates, code, styles and locales cache for 10 minutes, images and fonts for a week.

The old GitHub Pages address (joiha-steven.github.io/flux-rc) still publishes the repo root from `main`. The root has no `index.html`, so Pages serves `404.html` for every path, and its script sends the visitor to the same path, query and hash on https://flux-rc.stevensdesk.com (a plain link covers browsers without JavaScript). `404.html` is outside `site/`, so Cloudflare never serves it.

Other branches get a preview build (`npx wrangler preview`, which needs the empty `previews` block in `wrangler.jsonc`). The Cloudflare bot posts the URL on the pull request.

## Project layout

| Path | What it is |
|------|------------|
| `site/` | Everything the website serves, at the same paths it has on the site (`site/vi/` is `/vi/`). Nothing else is deployed |
| `site/index.html` | The page (English, at `/`) |
| `site/vi/`, `de/`, `ja/`, `zh/`, `zh-hant/`, `ru/`, `ko/`, `es/` | The page in each language. Generated by `npm run pages`, do not edit by hand |
| `site/guide/` | The PIN guide. `site/guide/index.html` is English and the template, the other languages (`site/vi/guide/` and so on) are generated by `npm run guide` from `site/locales/guide/` |
| `site/serial/` | The serial reader. Same layout as the guide: English template, other languages generated by `npm run serial` from `site/locales/serial/` |
| `site/sw.js`, `site/manifest.webmanifest` | Offline support and add to home screen, see "Offline" in `docs/design.md` |
| `site/styles/` | CSS |
| `site/src/core/` | The protocol (config to fields, fields to frames, frames to GIF, validation), plus short share codes, the QR encoder, runtime estimates and blink rhythms. No DOM |
| `site/src/data/` | Quick templates, vendor presets, PIN data |
| `site/src/ui/` | Page logic: rendering, state, storage, the program steps and the PIN rhythm guide |
| `site/locales/` | Every user-visible string. `en.js` is the source, see `site/locales/README.md` |
| `site/robots.txt`, `site/sitemap.xml`, `site/assets/og.jpg` | Search engines and link previews |
| `site/_headers`, `site/.assetsignore`, `wrangler.jsonc` | Cloudflare deploy settings |
| `404.html` | Redirect for the old GitHub Pages address, see "Deploy"; not deployed to Cloudflare |
| `scripts/` | The page generators (shared sub-page module in `scripts/lib/`), the icon generator (`npm run icons`) and the optional QR decode check (`docs/qr.md`); not deployed |
| `test/` | Node tests. `test/fixtures/` holds GIFs recorded from the original programmer |
| `docs/` | `protocol.md` (the optical protocol), `config-model.md` (the config object the UI edits), `design.md` (layout and behaviour), `qr.md` (QR encoder and how it was verified) |
| `docs/screenshots/` | The images in this README: `hero`, `phone`, `features`, `guide` and `languages` (not deployed) |
| `LICENSE` | MIT License for the code |

## How it works

The light reads how long each white pulse lasts: 40 ms is a 0, 140 ms is a 1, 240 ms means "leave this setting alone". A packet is a header, 15 settings and a checksum, and it loops until you stop. flux-rc builds the same animated GIF as the original programmer, byte for byte. The details are in [docs/protocol.md](docs/protocol.md).

## Status

- The encoder matches all ten GIFs recorded from the original, byte for byte.
- It has programmed a real flashlight, and the PIN rhythm guide has been used on a real light.
- The advanced settings (thermal limit, output limits, PIN, switch timeout) come from vendor presets and have not been tried on a light yet.
- The runtime estimates come from Lux-RC's datasheets and typical cell capacities, not from timing a real light. Measured runtimes are welcome.

## License

The code is under the [MIT License](LICENSE): use it, change it, share it. The bundled Plum Sans and Plum Mono fonts (based on Inter and JetBrains Mono) are under the SIL Open Font License, see `site/assets/fonts/`. Lux-RC, NXS, Oveready, TorchLAB and BOSS are names of their owners and are only used to say which lights this works with.

## Visitor counts

Visits to https://flux-rc.stevensdesk.com/ are counted by Cloudflare Web Analytics. Cloudflare adds its small script to the page when it serves it; it uses no cookies and does not follow you across sites. The code in this repo makes no other outside requests.
