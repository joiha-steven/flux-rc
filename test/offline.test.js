// sw.js precaches the app shell so a visitor with no signal can still open the page and program a light.
// This keeps its PRECACHE list in sync with what the pages really load: a file added to the pages without
// a line in sw.js would be missing offline, and a listed file that does not exist breaks the install.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { dirname, join, normalize, relative, posix } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'site');
const read = (file) => readFileSync(join(root, file), 'utf8');
const sw = read('sw.js');

const listBody = sw.match(/const PRECACHE = \[([\s\S]*?)\];/);
const PRECACHE = listBody ? [...listBody[1].matchAll(/'([^']+)'/g)].map((m) => m[1]) : [];

/** A URL path to the file that serves it ("/vi/" -> "vi/index.html"). */
const fileOf = (path) => (path.endsWith('/') ? `${path.slice(1)}index.html` : path.slice(1));

const SUBPAGES = ['guide', 'serial'];

/** Every page: the root and the sub-pages, plus each generated language folder that has them. */
function pages() {
  const out = ['/', ...SUBPAGES.map((dir) => `/${dir}/`)];
  for (const entry of readdirSync(root, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name.startsWith('.') || SUBPAGES.includes(entry.name)) continue;
    if (existsSync(join(root, entry.name, 'index.html'))) out.push(`/${entry.name}/`);
    for (const dir of SUBPAGES) if (existsSync(join(root, entry.name, dir, 'index.html'))) out.push(`/${entry.name}/${dir}/`);
  }
  return out;
}

/** Site files a module imports, static or dynamic. A template path (`locales/${lang}.js`) matches every file it can name. */
function importsOf(file) {
  const source = read(file);
  const specifiers = [...source.matchAll(/^\s*(?:import|export)\s[^'"]*?from\s*['"](\.[^'"]+)['"]/gm)]
    .concat([...source.matchAll(/^\s*import\s*['"](\.[^'"]+)['"]/gm)])
    .concat([...source.matchAll(/\bimport\(\s*['"`](\.[^'"`]+)['"`]\s*\)/g)])
    .map((m) => m[1]);
  return specifiers.flatMap((s) => {
    const path = relative(root, normalize(join(root, dirname(file), s)));
    if (!path.includes('${')) return [path];
    const dir = dirname(path);
    const pattern = new RegExp(`^${posix.basename(path).replace(/\./g, '\\.').replace(/\$\{[^}]+\}/g, '[^/]+')}$`);
    return readdirSync(join(root, dir)).filter((name) => pattern.test(name)).map((name) => join(dir, name));
  });
}

/** Every site file the pages need to work offline, as root-absolute URL paths. */
function needed() {
  const files = new Set();
  const modules = [];
  for (const page of pages()) {
    files.add(page);
    const html = read(fileOf(page));
    for (const [tag] of html.matchAll(/<(?:link|script)\b[^>]*>/g)) {
      const url = tag.match(/\s(?:href|src)="(\/[^"/][^"]*|\/)"/)?.[1];
      if (!url || /rel="(?:canonical|alternate)"/.test(tag)) continue;
      files.add(url);
      if (/type="module"/.test(tag) || /rel="modulepreload"/.test(tag)) modules.push(url.slice(1));
    }
  }
  const seen = new Set();
  while (modules.length) {
    const file = modules.pop();
    if (seen.has(file)) continue;
    seen.add(file);
    files.add(`/${file}`);
    modules.push(...importsOf(file));
  }
  for (const path of [...files].filter((p) => p.endsWith('.css'))) {
    for (const [, url] of read(fileOf(path)).matchAll(/url\(["']?([^"')]+)["']?\)/g)) {
      files.add(posix.normalize(posix.join(posix.dirname(path), url)));
    }
  }
  if (files.has('/manifest.webmanifest')) {
    for (const icon of JSON.parse(read('manifest.webmanifest')).icons) files.add(icon.src);
  }
  // Images the UI names with template strings (src/ui/modes-list.js, src/ui/render/groups.js): the small
  // ones are precached; full-size beam images are cached on first use.
  for (const name of readdirSync(join(root, 'assets'))) {
    if (/-thumb\.webp$|^battery-.*\.webp$/.test(name)) files.add(`/assets/${name}`);
  }
  return files;
}

test('sw.js has a PRECACHE list without duplicates', () => {
  assert.ok(PRECACHE.length > 0, 'PRECACHE found in sw.js');
  assert.equal(new Set(PRECACHE).size, PRECACHE.length);
});

test('every file the pages need is precached', () => {
  const listed = new Set(PRECACHE);
  const missing = [...needed()].filter((path) => !listed.has(path)).sort();
  assert.deepEqual(missing, [], 'add these to PRECACHE in sw.js');
});

test('every precached file exists', () => {
  const absent = PRECACHE.filter((path) => !path.startsWith('/') || !existsSync(join(root, fileOf(path))));
  assert.deepEqual(absent, []);
});

test('the service worker is deployed and never cached for long', () => {
  const ignored = read('.assetsignore').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
  for (const file of ['sw.js', 'manifest.webmanifest']) assert.ok(!ignored.includes(file), `${file} is uploaded`);
  assert.match(read('_headers'), /^\/sw\.js\n\s+Cache-Control: no-cache$/m);
});

test('the worker leaves cross-origin and non-GET requests alone', () => {
  assert.match(sw, /request\.method !== 'GET'\) return;/);
  assert.match(sw, /origin !== self\.location\.origin\) return;/);
});
