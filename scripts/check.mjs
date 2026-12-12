// One check command: runs the test suite and prints only the verdict, failing
// tests with their error blocks, and the summary counters.
// Exit code is the test runner's. `--verbose` (or FLUX_VERBOSE=1) prints the full log.
// Extra args are passed through as test files (default: test/*.test.js).
import { spawnSync } from 'node:child_process';
import { readdirSync } from 'node:fs';

const args = process.argv.slice(2);
const verbose = args.includes('--verbose') || process.env.FLUX_VERBOSE === '1';
let files = args.filter((a) => a !== '--verbose');
if (!files.length) {
  files = readdirSync('test').filter((f) => f.endsWith('.test.js')).map((f) => `test/${f}`);
}

const r = spawnSync(process.execPath, ['--test', '--test-reporter=tap', ...files], {
  encoding: 'utf8',
  maxBuffer: 256 * 1024 * 1024,
  // Drop the parent runner's marker so check.mjs also works when run from inside a test.
  env: Object.fromEntries(Object.entries(process.env).filter(([k]) => k !== 'NODE_TEST_CONTEXT')),
});
const out = (r.stdout || '') + (r.stderr || '');
const status = r.status ?? 1;

if (verbose) {
  process.stdout.write(out);
  process.exit(status);
}

const lines = out.split('\n');
const summary = lines.filter((l) => /^# (tests|pass|fail|cancelled|skipped) /.test(l));
// Failing blocks: from each top-level "not ok" line to the next top-level "ok"/"not ok".
const failures = [];
for (let i = 0; i < lines.length; i++) {
  if (/^not ok /.test(lines[i])) {
    failures.push(lines[i]);
    for (let j = i + 1; j < lines.length && !/^(not )?ok /.test(lines[j]); j++) {
      if (lines[j].startsWith('#')) break;
      failures.push(lines[j]);
    }
  }
}
if (failures.length) console.log(failures.slice(0, 80).join('\n'));
console.log(summary.join('\n'));
if (status !== 0 && !failures.length) console.log(lines.slice(-30).join('\n'));
console.log(status === 0 ? 'CHECK OK' : `CHECK FAILED (exit ${status}); rerun with --verbose for the full log`);
process.exit(status);
