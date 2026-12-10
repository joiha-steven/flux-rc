// The header bar is the same on the programmer, the PIN guide and the serial page in every language, so nothing moves between pages.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LANGUAGES, guidePath, serialPath } from '../site/src/ui/i18n.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'site');
const read = (path) => readFileSync(join(root, path), 'utf8');
const bar = (html) => html.match(/<header class="topbar">\s*<div class="page topbar-inner">([\s\S]*?)<\/div>\s*(?:<div class="page hero">|<\/header>)/)[1];
// What may differ between the pages: the wordmark's tag (h1 on the programmer) and its href, the current-page mark, the i18n hooks.
const normal = (html) => bar(html)
  .replace(/<h1 class="wordmark">flux-rc<\/h1>/, '<a class="wordmark" href="HOME">flux-rc</a>')
  .replace(/<a class="wordmark" href="[^"]*">/, '<a class="wordmark" href="HOME">')
  .replace(/ aria-current="page"/g, '')
  .replace(/ data-guide-link/g, '')
  .replace(/(id="btn-theme") aria-label="[^"]*" title="[^"]*"/, '$1') // the programmer's label is set by theme.js, the sub-pages are localised statically
  .replace(/&quot;/g, '"')
  .replace(/\s+/g, ' ');

test('every language: the guide and serial header bars equal the programmer\'s and mark their own link', () => {
  for (const language of LANGUAGES) {
    const dir = language.path ? `${language.path}/` : '';
    const main = read(`${dir}index.html`);
    for (const [name, path, link] of [['guide', guidePath(language.code), 'btn-guide'], ['serial', serialPath(language.code), 'btn-serial']]) {
      const page = read(`${dir}${name}/index.html`);
      assert.equal(normal(page), normal(main), `${language.code} ${name} header differs from the programmer's`);
      assert.match(page, new RegExp(`<a class="nav-link" id="${link}" href="${path}" aria-current="page"`), `${language.code} ${name} current mark`);
      assert.equal((page.match(/aria-current="page"/g) || []).length, 1, `${language.code} ${name}: one current link`);
      assert.doesNotMatch(page, /class="tagline"|topbar-actions|id="btn-program"/, `${language.code} ${name}: old header parts`);
    }
    assert.equal((main.match(/aria-current="page"/g) || []).length, 0, `${language.code} programmer marks no link`);
  }
});
