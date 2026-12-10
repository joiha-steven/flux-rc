// Writes the PIN guide in every language. guide/index.html is the English page and the template: its blocks between the
// "guide-tagline", "guide-main" and "guide-jsonld" markers are filled from locales/guide/<code>.js and src/data/pins.js, and every
// other language gets <path>/guide/index.html (vi/guide/, de/guide/ ...). Run `npm run guide` after changing the template, a guide
// locale or the pins; test/guide.test.js fails when a page is stale.
// A language whose locales/guide/<code>.js does not exist yet is skipped with a warning (no fallback to English text, which would
// publish an English page under a translated URL); test/guide-i18n.test.js fails until the file exists.
import en from '../site/locales/guide/en.js';
import { mainHtml, jsonLd, taglineHtml } from '../site/src/ui/guide-html.js';
import { defineSubpage, isMain } from './lib/subpages.mjs';

const page = defineSubpage({
  dir: 'guide',
  script: 'build-guide.mjs',
  en,
  fillers: (html, s, { home, main, block }) =>
    block(block(block(html, 'guide-tagline', taglineHtml(main)), 'guide-main', `  ${mainHtml(s, home)}`), 'guide-jsonld', `<script type="application/ld+json">\n${jsonLd(s)}\n</script>`),
  // A guide locale without the metaTitle / metaDescription / ogDescription keys yet falls back to the h1 and lead.
  head: (s) => ({ title: s.metaTitle ?? `${s.h1}: ${s.v1Name} / ${s.v2Name}`, description: s.metaDescription ?? s.lead, ogDescription: s.ogDescription }),
});

export const guideUrl = page.url;
export const guideFile = page.file;
export const fill = page.fill;
export const loadGuideStrings = page.loadPageStrings;
export const renderAll = page.renderAll;

if (isMain(import.meta.url)) await page.writeAll();
