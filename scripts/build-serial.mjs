// Writes the serial reader page in every language. serial/index.html is the English page and the template: its blocks between the
// "serial-tagline", "serial-main" and "serial-jsonld" markers are filled from locales/serial/<code>.js, and every other language gets
// <path>/serial/index.html (vi/serial/, de/serial/ ...). Run `npm run serial` after changing the template or a serial locale;
// test/serial.test.js fails when a page is stale. Same generator as the PIN guide (scripts/lib/subpages.mjs).
import en from '../site/locales/serial/en.js';
import { mainHtml, jsonLd } from '../site/src/ui/serial-html.js';
import { taglineHtml } from '../site/src/ui/guide-html.js';
import { defineSubpage, isMain } from './lib/subpages.mjs';

const page = defineSubpage({
  dir: 'serial',
  script: 'build-serial.mjs',
  en,
  fillers: (html, s, { home, main, block }) =>
    block(block(block(html, 'serial-tagline', taglineHtml(main)), 'serial-main', `  ${mainHtml(s, home)}`), 'serial-jsonld', `<script type="application/ld+json">\n${jsonLd(s)}\n</script>`),
  head: (s) => ({ title: s['serial.metaTitle'], description: s['serial.metaDescription'], ogDescription: s['serial.ogDescription'] }),
});

export const serialUrl = page.url;
export const serialFile = page.file;
export const loadSerialStrings = page.loadPageStrings;
export const renderAll = page.renderAll;
export const stalePages = page.stalePages;

if (isMain(import.meta.url)) await page.writeAll();
