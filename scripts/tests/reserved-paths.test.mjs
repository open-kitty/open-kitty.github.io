import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

process.env.OK_RESERVED_PATHS_NO_CLI = '1';
const { reservedClashes } = await import('../check-reserved-paths.mjs');
const SCRIPT = fileURLToPath(new URL('../check-reserved-paths.mjs', import.meta.url));

function dist(entries) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ok-reserved-'));
  for (const e of entries) fs.mkdirSync(path.join(dir, e));
  return dir;
}
function cli(args, cwd) {
  const env = { ...process.env };
  delete env.OK_RESERVED_PATHS_NO_CLI;
  return spawnSync(process.execPath, [SCRIPT, ...args], { encoding: 'utf8', env, cwd });
}

test('flags a top-level entry named after a project site, case-insensitively', () => {
  assert.deepEqual(reservedClashes(['index.html', 'Wayfinder', 'values'], ['wayfinder']), ['Wayfinder']);
  assert.deepEqual(reservedClashes(['index.html', 'ecosystem'], ['spec-kitty']), []);
});

test('CLI: passes a clean dist and fails one that shadows a project site', () => {
  assert.equal(cli([dist(['values', 'ecosystem'])]).status, 0);
  const bad = cli([dist(['values', 'wayfinder'])]);
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /\/wayfinder\//);
});

test('CLI: reserves "simple" (T018) and every catalogue id', () => {
  assert.equal(cli([dist(['simple'])]).status, 1);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ok-reserved-cat-'));
  const cat = path.join(dir, 'ecosystem.yaml');
  fs.writeFileSync(cat, 'version: 1\nrepositories:\n  - id: newrepo\n');
  assert.equal(cli([dist(['newrepo']), '--catalogue', cat]).status, 1);
  assert.equal(cli([dist(['newrepo']), '--catalogue', path.join(dir, 'missing.yaml')]).status, 0, 'a missing catalogue adds nothing');
});

test('CLI: fails closed when run through a path with a space or a symlink, or on a bad catalogue', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ok reserved space-'));
  const copy = path.join(dir, 'check-reserved-paths.mjs');
  fs.symlinkSync(SCRIPT, copy);
  const env = { ...process.env };
  delete env.OK_RESERVED_PATHS_NO_CLI;
  const viaLink = spawnSync(process.execPath, [copy, dist(['doc-kitty'])], { encoding: 'utf8', env });
  assert.equal(viaLink.status, 1, 'the check still runs through a symlinked path containing a space');
  const empty = path.join(dir, 'empty.yaml');
  fs.writeFileSync(empty, '');
  const bad = cli([dist(['values']), '--catalogue', empty]);
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /ERROR: .*expected a catalogue/);
  assert.equal(cli([path.join(dir, 'no-dist')]).status, 1, 'a missing dist fails');
});
