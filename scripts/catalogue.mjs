// @ts-check
/*
 * The ecosystem catalogue: validation and image derivation.
 *
 * The catalogue lives in open-kitty/.github (ecosystem.yaml). Each entry
 * describes one repository of the ecosystem; src/pages/ecosystem.astro renders
 * them. Every problem in the file is collected and reported in one error that
 * names the entry and the field, so a typo never ships silently.
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { parse } from 'yaml';

/** Largest image the hub serves (NFR-001). */
export const MAX_IMAGE_BYTES = 100 * 1024;
const IMAGE_WIDTH = 640;
const FIELDS = ['id', 'name', 'description', 'image', 'image_alt', 'github', 'docs', 'status'];
/**
 * Where a repository stands, when it is not one of the principal repositories
 * (no status): src/pages/ecosystem.astro shows each status in its own section.
 */
export const STATUSES = ['incubating', 'preserved-research'];
const REQUIRED = ['id', 'name', 'description', 'image', 'image_alt', 'github'];

/** @typedef {{ id: string, name: string, description: string, image: string, image_alt: string, github: string, docs?: string, status?: 'incubating' | 'preserved-research' }} CatalogueEntry */

function isUrl(value, prefix) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && value.startsWith(prefix);
  } catch {
    return false;
  }
}

/**
 * Validate a parsed catalogue. Returns the entries or throws one error listing every problem.
 * @param {unknown} data
 * @param {(image: string) => boolean} imageExists
 * @returns {CatalogueEntry[]}
 */
export function validateCatalogue(data, imageExists) {
  const problems = [];
  const doc = /** @type {any} */ (data);
  if (!doc || typeof doc !== 'object') throw new Error('[catalogue] the file is not a YAML mapping');
  if (doc.version !== 1) problems.push(`version: expected 1, got ${JSON.stringify(doc.version)}`);
  for (const key of Object.keys(doc)) if (!['version', 'repositories'].includes(key)) problems.push(`unknown top-level key "${key}"`);
  if (!Array.isArray(doc.repositories) || doc.repositories.length === 0) problems.push('repositories: expected a non-empty list');
  const seen = new Set();
  for (const [i, entry] of (Array.isArray(doc.repositories) ? doc.repositories : []).entries()) {
    const where = `repositories[${i}]${entry && typeof entry.id === 'string' ? ` (${entry.id})` : ''}`;
    if (!entry || typeof entry !== 'object') {
      problems.push(`${where}: expected a mapping`);
      continue;
    }
    for (const key of Object.keys(entry)) if (!FIELDS.includes(key)) problems.push(`${where}: unknown field "${key}"`);
    for (const key of REQUIRED) {
      if (typeof entry[key] !== 'string' || !entry[key].trim()) problems.push(`${where}: "${key}" is required`);
    }
    if (typeof entry.id === 'string') {
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.id)) problems.push(`${where}: "id" must be kebab-case`);
      if (seen.has(entry.id)) problems.push(`${where}: duplicate id`);
      seen.add(entry.id);
    }
    if (typeof entry.description === 'string' && entry.description.trim().length > 300) {
      problems.push(`${where}: "description" is longer than 300 characters`);
    }
    if (typeof entry.github === 'string' && !isUrl(entry.github, 'https://github.com/')) {
      problems.push(`${where}: "github" must be an https://github.com/ URL`);
    }
    if (entry.docs !== undefined && (typeof entry.docs !== 'string' || !isUrl(entry.docs, 'https://'))) {
      problems.push(`${where}: "docs" must be an https URL`);
    }
    if (entry.status !== undefined && !STATUSES.includes(entry.status)) {
      problems.push(`${where}: "status" must be one of ${STATUSES.join(', ')}`);
    }
    if (typeof entry.image === 'string' && entry.image.trim()) {
      if (entry.image.includes('..') || path.isAbsolute(entry.image)) problems.push(`${where}: "image" must be a path inside the repository`);
      else if (!imageExists(entry.image)) problems.push(`${where}: image "${entry.image}" not found (or not a file)`);
    }
  }
  if (problems.length) throw new Error(`[catalogue] ${problems.length} problem(s):\n  - ${problems.join('\n  - ')}`);
  return doc.repositories.map((e) => ({ ...e, description: e.description.trim() }));
}

/**
 * Read, validate and derive the hub images.
 * @param {{ file: string, imageRoot: string, publicDir: string }} opts
 */
export async function buildCatalogue({ file, imageRoot, publicDir }) {
  if (!fs.existsSync(file)) throw new Error(`[catalogue] not found: ${file}`);
  let data;
  try {
    data = parse(fs.readFileSync(file, 'utf8'));
  } catch (error) {
    throw new Error(`[catalogue] ${file}: ${error instanceof Error ? error.message : error}`);
  }
  const entries = validateCatalogue(data, (image) => {
    const abs = path.join(imageRoot, image);
    return fs.existsSync(abs) && fs.statSync(abs).isFile();
  });
  const outDir = path.join(publicDir, 'ecosystem');
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });
  const result = [];
  for (const [i, entry] of entries.entries()) {
    const target = path.join(outDir, `${entry.id}.webp`);
    let info;
    try {
      info = await sharp(path.join(imageRoot, entry.image))
        .resize({ width: IMAGE_WIDTH, withoutEnlargement: true })
        .webp({ quality: 78 })
        .toFile(target);
    } catch (error) {
      throw new Error(
        `[catalogue] repositories[${i}] (${entry.id}): image "${entry.image}" could not be read: ${error instanceof Error ? error.message : error}`,
      );
    }
    if (info.size > MAX_IMAGE_BYTES) {
      throw new Error(`[catalogue] ${entry.id}: derived image is ${info.size} bytes, over ${MAX_IMAGE_BYTES}`);
    }
    result.push({ ...entry, image: `/ecosystem/${entry.id}.webp`, width: info.width, height: info.height });
  }
  return result;
}
