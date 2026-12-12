# flux-rc — rules for agents

Read `MAP.md` first (file map, commands), then the doc for the part you touch: `docs/protocol.md` (core),
`docs/config-model.md` (config object), `docs/design.md` (UI).

## Language

Everything in this repo is English: code, identifiers, comments, commit messages, docs, UI text,
file names, test names. No exceptions.

## Constraints

- No dependencies, no build step, no framework. Plain HTML, CSS and ES modules. Node only runs
  tests (`node --test`) and the page generator.
- Everything the website serves lives in `site/` (Cloudflare uploads only that folder); the repo root keeps
  docs, scripts, tests and config. Never put repo tooling in `site/`. Root `404.html` is only for the old
  GitHub Pages address (redirect); it is not deployed.
- The language pages (`site/vi/`, `site/de/`, `ja/`, `zh/`, `zh-hant/`, `ru/`, `ko/`, `es/`) are
  generated from `site/index.html` and `site/locales/` by `npm run pages` and committed; edit those two,
  never the generated files, and rerun the script (a test fails when they are stale).
  The PIN guide pages (`site/guide/` is English and the template; `site/*/guide/` are generated) come from
  `site/guide/index.html` and `site/locales/guide/` by `npm run guide`: same rule, edit the sources and rerun.
- No external requests at runtime: no CDNs, web fonts, analytics or trackers. The one exception is the
  Cloudflare Web Analytics script, which Cloudflare injects at the edge; never add it to the source.
- `site/src/core/` has no DOM access and is fully covered by tests.
- Keep files small (aim for under 300 lines). Split by responsibility.
- User-visible text lives in site/locales/en.js; never hard-code UI strings.

## The protocol is fixed by recordings

`test/fixtures/` holds GIFs and decoded fields recorded from the original programmer on
2026-10-24. The encoder must reproduce every fixture GIF byte for byte. Never edit a fixture or
relax a test to make it pass; if a rule seems wrong, report it with evidence instead.

## Checks before calling something done

- `npm test` is green. It prints only the verdict and failing tests; `npm run test:verbose` prints everything.
- UI changes: serve with `npm run serve`, check widths 375, 768 and 1440 in both colour schemes.
  Measure layout with `~/.claude/tools/do-giao-dien.js` until clean, then one screenshot per width as proof.

## Keep context small

- Read page state from text first (`read_page`, `get_page_text`, `find`, `javascript_tool`), not screenshots.
  Screenshot only as final proof or to judge layout, at `scale: 0.5` when that is enough.
- Run long commands as `cmd > /tmp/x.log 2>&1; rc=$?; grep -nE 'FAIL|error' /tmp/x.log | head -30; tail -5 /tmp/x.log; echo rc=$rc`.
- Decisions made go into `HISTORY.md` right away.
