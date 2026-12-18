#!/usr/bin/env node
// @ts-check
/*
 * C-003: the organisation site shares open-kitty.github.io with every project
 * site, which GitHub serves at /<repository>/. A top-level path in this site's
 * build named after a repository would shadow that project's site, so this
 * check fails if dist/ has one.
 *
 *   node scripts/check-reserved-paths.mjs dist [--catalogue <ecosystem.yaml>]...
 *
 * The reserved names are KNOWN_PROJECT_SITES below plus every id in the
 * catalogue(s) given. A repository that publishes a site but is in neither list
 * is not protected: add it to KNOWN_PROJECT_SITES or to the catalogue.
 *
 * The check fails closed: it always runs when executed (no main-module guard
 * that could skip it), and any error exits non-zero.
 */
import fs from 'node:fs';
import { parseArgs } from 'node:util';
import { parse } from 'yaml';

/** Project sites published under the organisation domain, catalogued or not. */
export const KNOWN_PROJECT_SITES = ['spec-kitty', 'spec-kitty-charter', 'spec-kitty-events', 'open-packs', 'doc-kitty', 'wayfinder'];

/** Other top-level names reserved on the domain, such as the package index name (T018). */
export const RESERVED_NAMES = ['simple'];

export function reservedClashes(entries, reserved) {
  const set = new Set(reserved.map((r) => r.toLowerCase()));
  return entries.filter((e) => set.has(e.toLowerCase()));
}

/** Ids from a catalogue file; a missing file contributes none, a malformed one is an error. */
export function catalogueIds(file) {
  if (!fs.existsSync(file)) return [];
  const doc = parse(fs.readFileSync(file, 'utf8'));
  if (!doc || !Array.isArray(doc.repositories)) throw new Error(`${file}: expected a catalogue with a "repositories" list`);
  return doc.repositories.map((r) => r.id).filter((id) => typeof id === 'string');
}

/** @param {string[]} argv */
export function run(argv) {
  const { values, positionals } = parseArgs({ args: argv, allowPositionals: true, options: { catalogue: { type: 'string', multiple: true } } });
  const dist = positionals[0] ?? 'dist';
  const reserved = [...KNOWN_PROJECT_SITES, ...RESERVED_NAMES];
  for (const file of values.catalogue ?? []) reserved.push(...catalogueIds(file));
  const clashes = reservedClashes(fs.readdirSync(dist), reserved);
  if (clashes.length) {
    return { ok: false, message: `check-reserved-paths: FAIL: ${dist}/ publishes ${clashes.map((c) => `/${c}/`).join(', ')}, which would shadow a project site or reserved path` };
  }
  return { ok: true, message: `check-reserved-paths: OK: no top-level path in ${dist}/ shadows any of ${new Set(reserved).size} reserved name(s)` };
}

// Imported by the unit tests with OK_RESERVED_PATHS_NO_CLI=1; executed otherwise.
if (!process.env.OK_RESERVED_PATHS_NO_CLI) {
  try {
    const result = run(process.argv.slice(2));
    (result.ok ? console.log : console.error)(result.message);
    process.exitCode = result.ok ? 0 : 1;
  } catch (error) {
    console.error(`check-reserved-paths: ERROR: ${error instanceof Error ? error.message : error}`);
    process.exitCode = 1;
  }
}
