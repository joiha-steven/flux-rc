import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const run = (...a) => spawnSync(process.execPath, ['scripts/check.mjs', ...a], { encoding: 'utf8', env: Object.fromEntries(Object.entries(process.env).filter(([k]) => k !== 'NODE_TEST_CONTEXT')) });
const dir = mkdtempSync(join(tmpdir(), 'flux-check-'));
const good = join(dir, 'good.test.js');
const bad = join(dir, 'bad.test.js');
writeFileSync(good, "import {test} from 'node:test'; test('fine', () => {});\n");
writeFileSync(bad, "import {test} from 'node:test'; import assert from 'node:assert/strict'; test('broken thing', () => assert.equal(1, 2));\n");

test('check: passing run is short and exits 0', () => {
  const r = run(good);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /CHECK OK/);
  assert.ok(r.stdout.split('\n').length < 12);
});

test('check: failing run keeps exit code and shows the failing test', () => {
  const r = run(bad);
  assert.notEqual(r.status, 0);
  assert.match(r.stdout, /not ok .*broken thing/);
  assert.match(r.stdout, /CHECK FAILED/);
});

test('check: --verbose prints the full log', () => {
  const r = run('--verbose', good);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /duration_ms/);
});
