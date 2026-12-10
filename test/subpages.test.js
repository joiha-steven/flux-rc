import { test } from 'node:test';
import assert from 'node:assert/strict';
import { swap, block, defineSubpage } from '../scripts/lib/subpages.mjs';

test('swap throws when the template no longer matches', () => {
  assert.equal(swap('a b', /b/, 'c'), 'a c');
  assert.throws(() => swap('a b', /x/, 'c', 'unit'), /unit: template no longer matches/);
});

test('block replaces only the marked body', () => {
  const html = 'x<!-- m:start -->old<!-- m:end -->y';
  assert.equal(block(html, 'm', 'new'), 'x<!-- m:start -->\nnew\n<!-- m:end -->y');
  assert.throws(() => block(html, 'other', 'new'));
});

test('a page definition exposes URL and file per language', () => {
  const page = defineSubpage({ dir: 'guide', script: 'build-guide.mjs', en: {}, fillers: (h) => h, head: () => ({ title: 't', description: 'd' }) });
  assert.match(page.url({ code: 'vi' }), /\/vi\/guide\/$/);
  assert.equal(page.file({ code: 'en' }), 'guide/index.html');
  assert.equal(page.file({ code: 'vi', path: 'vi' }), 'vi/guide/index.html');
});
