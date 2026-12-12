# History (decisions already made)

Add new decisions here as soon as they are made, so context compaction cannot lose them.
Newest last. Format: date, decision, why.

- 2026-10-24: Repo made public (`joiha-steven/flux-rc`). Built as a clone of the lux-rc NXS R1 programmer; the encoder must match recorded GIFs byte for byte (`docs/protocol.md`).
- 2026-10-24: Whole repo is English only (code, comments, docs, UI text, commits). Why: owner's request.
- 2026-10-24: Tested on a real light; programming works. Advanced settings (thermal, limits, PIN, timeout) are not yet tried on a light.
- 2026-10-24: About section says: fan project, not affiliated with Lux-RC, non-commercial, use at own risk. Links to Lux-RC carry `rel=nofollow`.
- 2026-10-24: No analytics, cookies, trackers or external requests, publicly promised. Visit numbers come only from Cloudflare's edge analytics; never add a script.
- 2026-10-25: Hosting moved from GitHub Pages to Cloudflare Workers static assets (`flux-rc.stevensdesk.com`, project `flux-rc-stevensdesk-com`), built on every push to main (~40 s). Why: GitHub Pages felt slow. Old github.io address redirects via a script. If a deploy does not start: Cloudflare Settings, Build (the Git link and API token were lost once and had to be reconnected).
- 2026-10-24: Headless Chrome tests need `--mute-audio` (the page beeps the PIN rhythm).
