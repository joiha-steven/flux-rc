// The old GitHub Pages site serves the repo root, which has only 404.html (the site is in site/).
// Its inline script must send every old URL to the same path on the new domain.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';

const repo = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(repo, '404.html'), 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];

/** Where the script sends a visitor at `url`, or null when it stays. */
function target(url) {
  const u = new URL(url);
  let went = null;
  const location = { hostname: u.hostname, pathname: u.pathname, search: u.search, hash: u.hash, replace: (to) => { went = to; } };
  runInNewContext(script, { location });
  return went;
}

test('404.html sends old GitHub Pages URLs to the same path on the new domain', () => {
  const base = 'https://joiha-steven.github.io';
  assert.equal(target(`${base}/flux-rc/`), 'https://flux-rc.stevensdesk.com/');
  assert.equal(target(`${base}/flux-rc`), 'https://flux-rc.stevensdesk.com/');
  assert.equal(target(`${base}/flux-rc/vi/`), 'https://flux-rc.stevensdesk.com/vi/');
  assert.equal(target(`${base}/flux-rc/de/guide/`), 'https://flux-rc.stevensdesk.com/de/guide/');
  assert.equal(target(`${base}/flux-rc/#s=abc`), 'https://flux-rc.stevensdesk.com/#s=abc');
  assert.equal(target(`${base}/flux-rc/vi/?x=1#s=abc`), 'https://flux-rc.stevensdesk.com/vi/?x=1#s=abc');
  assert.equal(target(`${base}/flux-rcx/`), 'https://flux-rc.stevensdesk.com/flux-rcx/');
});

test('404.html stays put on any other host and links to the new domain without JavaScript', () => {
  assert.equal(target('https://flux-rc.stevensdesk.com/missing'), null);
  assert.equal(target('http://localhost:8080/404.html'), null);
  assert.match(html, /<a href="https:\/\/flux-rc\.stevensdesk\.com\/">/);
});

test('the redirect in 404.html matches the one kept in site/index.html', () => {
  assert.ok(readFileSync(join(repo, 'site', 'index.html'), 'utf8').includes(`<script>${script}</script>`));
});
