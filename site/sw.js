// Service worker: lets a visitor with no signal open a page they visited before and program their light.
// Network first for every same-origin GET, so an online visitor always runs what the server has (with the
// same HTTP caching as without this file); the cache is only the fallback when the network fails or is slow.
// Cross-origin requests (the Cloudflare analytics beacon) and non-GET requests are not touched.
// test/offline.test.js keeps PRECACHE in sync with the files the pages load. See docs/design.md "Offline".

// Bump when PRECACHE changes shape or old caches should go; a deploy that only changes files does not need it
// (network first refreshes the cache on each online load).
const VERSION = '2026-12-11.2';
const CACHE = `flux-rc-${VERSION}`;
const NAVIGATION_TIMEOUT = 3000;

// The app shell, fetched on install. Large beam images are cached on first use only.
const PRECACHE = [
  '/',
  '/vi/',
  '/de/',
  '/ja/',
  '/zh/',
  '/zh-hant/',
  '/ru/',
  '/ko/',
  '/es/',
  '/guide/',
  '/vi/guide/',
  '/de/guide/',
  '/ja/guide/',
  '/zh/guide/',
  '/zh-hant/guide/',
  '/ru/guide/',
  '/ko/guide/',
  '/es/guide/',
  '/serial/',
  '/vi/serial/',
  '/de/serial/',
  '/ja/serial/',
  '/zh/serial/',
  '/zh-hant/serial/',
  '/ru/serial/',
  '/ko/serial/',
  '/es/serial/',
  '/manifest.webmanifest',
  '/styles/controls.css',
  '/styles/fonts.css',
  '/styles/frame.css',
  '/styles/guide.css',
  '/styles/layout.css',
  '/styles/overlays.css',
  '/styles/print.css',
  '/styles/program.css',
  '/styles/serial.css',
  '/styles/tiles.css',
  '/styles/tokens.css',
  '/locales/de.js',
  '/locales/en.js',
  '/locales/es.js',
  '/locales/ja.js',
  '/locales/ko.js',
  '/locales/ru.js',
  '/locales/vi.js',
  '/locales/zh-Hans.js',
  '/locales/zh-Hant.js',
  '/locales/serial/de.js',
  '/locales/serial/en.js',
  '/locales/serial/es.js',
  '/locales/serial/ja.js',
  '/locales/serial/ko.js',
  '/locales/serial/ru.js',
  '/locales/serial/vi.js',
  '/locales/serial/zh-Hans.js',
  '/locales/serial/zh-Hant.js',
  '/src/core/config.js',
  '/src/core/fields.js',
  '/src/core/gif.js',
  '/src/core/index.js',
  '/src/core/levels.js',
  '/src/core/modes.js',
  '/src/core/program.js',
  '/src/core/protocol.js',
  '/src/core/qr.js',
  '/src/core/rhythm.js',
  '/src/core/runtime.js',
  '/src/core/scales.js',
  '/src/core/serial-read.js',
  '/src/core/serial-taps.js',
  '/src/core/share-code.js',
  '/src/core/source.js',
  '/src/core/validate.js',
  '/src/data/presets.js',
  '/src/data/quick-presets.js',
  '/src/ui/app.js',
  '/src/ui/beeper.js',
  '/src/ui/boot.js',
  '/src/ui/card-config.js',
  '/src/ui/cell-pref.js',
  '/src/ui/clipboard.js',
  '/src/ui/config-summary.js',
  '/src/ui/controls.js',
  '/src/ui/derive.js',
  '/src/ui/dialog.js',
  '/src/ui/dialogs.js',
  '/src/ui/dom.js',
  '/src/ui/guide.js',
  '/src/ui/history-store.js',
  '/src/ui/i18n.js',
  '/src/ui/icons.js',
  '/src/ui/issues.js',
  '/src/ui/language-menu.js',
  '/src/ui/mode-text.js',
  '/src/ui/modes-list.js',
  '/src/ui/pin-rhythm.js',
  '/src/ui/print-card.js',
  '/src/ui/program-run.js',
  '/src/ui/program-screen.js',
  '/src/ui/program-steps.js',
  '/src/ui/qr-svg.js',
  '/src/ui/render/advanced.js',
  '/src/ui/render/behaviour.js',
  '/src/ui/render/footer.js',
  '/src/ui/render/groups.js',
  '/src/ui/render/picker.js',
  '/src/ui/render/quick.js',
  '/src/ui/render/runtime-bar.js',
  '/src/ui/rhythm-preview.js',
  '/src/ui/rhythm-timeline.js',
  '/src/ui/runtime-text.js',
  '/src/ui/serial-mode.js',
  '/src/ui/serial-result.js',
  '/src/ui/serial-rounds.js',
  '/src/ui/serial-tap.js',
  '/src/ui/serial-text.js',
  '/src/ui/serial.js',
  '/src/ui/share-dialog.js',
  '/src/ui/share.js',
  '/src/ui/state.js',
  '/src/ui/storage.js',
  '/src/ui/subpage.js',
  '/src/ui/tabs.js',
  '/src/ui/theme.js',
  '/src/ui/toast.js',
  '/assets/fonts/plum-mono-cyrillic.woff2',
  '/assets/fonts/plum-mono-latin.woff2',
  '/assets/fonts/plum-mono-vietnamese.woff2',
  '/assets/fonts/plum-sans-cyrillic.woff2',
  '/assets/fonts/plum-sans-latin.woff2',
  '/assets/fonts/plum-sans-vietnamese.woff2',
  '/assets/beam-afterburning-thumb.webp',
  '/assets/beam-beacon-thumb.webp',
  '/assets/beam-high-thumb.webp',
  '/assets/beam-low-thumb.webp',
  '/assets/beam-max-thumb.webp',
  '/assets/beam-medium-thumb.webp',
  '/assets/beam-moonlight-thumb.webp',
  '/assets/beam-strobe-thumb.webp',
  '/assets/battery-1s-li-ion.webp',
  '/assets/battery-2s-cr123a.webp',
  '/assets/battery-2s-li-ion.webp',
  '/assets/icon-180.png',
  '/assets/icon-192.png',
  '/assets/icon-512.png',
  '/assets/icon-maskable-512.png',
];

// A response that followed a redirect cannot answer a navigation, so store a plain copy.
async function storable(response) {
  if (!response.redirected) return response;
  return new Response(await response.blob(), { status: response.status, statusText: response.statusText, headers: response.headers });
}

self.addEventListener('install', (event) => {
  // cache: 'reload' skips the HTTP cache, so the new worker stores the files as deployed now, all from one version.
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.all(PRECACHE.map(async (path) => {
      const response = await fetch(new Request(path, { cache: 'reload' }));
      if (!response.ok) throw new Error(`flux-rc sw: precache ${path} ${response.status}`);
      await cache.put(path, await storable(response));
    }));
    // Every answer comes from the network while it works, so the worker never pins a page to its own
    // version and swapping workers mid-session changes nothing an online page sees. Startup modules are
    // all fetched before the page registers the worker (after first render), so one page load cannot be
    // split across two caches. Taking over at once also means a fixed sw.js reaches visitors on their next
    // load instead of after every tab is closed, which is the real way to get stuck on an old version.
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((n) => n.startsWith('flux-rc-') && n !== CACHE).map((n) => caches.delete(n)));
    await self.clients.claim();
  })());
});

async function networkFirst(event) {
  const { request } = event;
  const navigate = request.mode === 'navigate';
  const cache = await caches.open(CACHE);
  // Pages are static, so a navigation is stored and looked up without its ?query (tracking tags):
  // "/?ref=x" still opens the cached "/". A #c= share hash never reaches the worker.
  const url = new URL(request.url);
  const key = navigate ? url.origin + url.pathname : request;
  const cached = () => cache.match(key);

  const network = fetch(request).then(async (response) => {
    // A failed cache write (quota, odd response) must not turn a good network answer into a failure.
    if (response.ok && response.type === 'basic') {
      await storable(response.clone()).then((copy) => cache.put(key, copy)).catch((error) => console.warn('flux-rc sw: cache write failed', error));
    }
    return response;
  });
  // Whatever answers first, let the network finish so the cache gets the fresh copy.
  event.waitUntil(network.catch(() => {}));

  let timer;
  // Only pages switch to the cache on a slow network. A module from the cache next to newer modules from the
  // network could import an export that no longer exists, so assets wait for the network and use the cache
  // only when the network fails.
  const slow = new Promise((resolve) => { if (navigate) timer = setTimeout(resolve, NAVIGATION_TIMEOUT); });
  try {
    const first = await Promise.race([network, slow.then(() => null)]);
    if (first) return first;
    // Slow network: use the cache if it has the file, else keep waiting for the network.
    return (await cached()) || (await network);
  } catch (error) {
    const hit = await cached();
    if (hit) return hit;
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  if (new URL(request.url).origin !== self.location.origin) return;
  // DevTools can send this mode, and fetch() throws on it outside same-origin mode.
  if (request.cache === 'only-if-cached' && request.mode !== 'same-origin') return;
  event.respondWith(networkFirst(event));
});
