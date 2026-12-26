import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateCatalogue } from '../catalogue.mjs';

const entry = (over = {}) => ({
  id: 'one',
  name: 'One',
  description: 'A repository.',
  image: 'assets/one.png',
  image_alt: 'A picture.',
  github: 'https://github.com/open-kitty/one',
  docs: 'https://open-kitty.github.io/one/',
  ...over,
});
const exists = () => true;

test('a valid catalogue passes, docs optional', () => {
  const { docs, ...noDocs } = entry({ id: 'two' });
  const out = validateCatalogue({ version: 1, repositories: [entry(), noDocs] }, exists);
  assert.equal(out.length, 2);
});

test('status is optional and keeps its value', () => {
  const out = validateCatalogue(
    { version: 1, repositories: [entry(), entry({ id: 'two', status: 'incubating' }), entry({ id: 'three', status: 'preserved-research' })] },
    exists,
  );
  assert.deepEqual(
    out.map((e) => e.status),
    [undefined, 'incubating', 'preserved-research'],
  );
});

for (const [name, data, pattern] of [
  ['missing field', { version: 1, repositories: [entry({ image_alt: '' })] }, /repositories\[0\] \(one\): "image_alt" is required/],
  ['bad github URL', { version: 1, repositories: [entry({ github: 'http://example.org' })] }, /\(one\): "github" must be/],
  ['bad docs URL', { version: 1, repositories: [entry({ docs: 'ftp://x' })] }, /\(one\): "docs" must be an https URL/],
  ['duplicate id', { version: 1, repositories: [entry(), entry()] }, /repositories\[1\] \(one\): duplicate id/],
  ['unknown field', { version: 1, repositories: [entry({ homepage: 'x' })] }, /unknown field "homepage"/],
  ['image escapes', { version: 1, repositories: [entry({ image: '../x.png' })] }, /inside the repository/],
  ['wrong version', { version: 2, repositories: [entry()] }, /version: expected 1/],
  ['empty list', { version: 1, repositories: [] }, /non-empty list/],
  ['unknown status', { version: 1, repositories: [entry({ status: 'archived' })] }, /\(one\): "status" must be one of incubating, preserved-research/],
]) {
  test(`rejects: ${name}`, () => assert.throws(() => validateCatalogue(data, exists), pattern));
}

test('rejects a missing image and reports every problem at once', () => {
  assert.throws(
    () => validateCatalogue({ version: 1, repositories: [entry({ name: '' })] }, () => false),
    (err) => /2 problem\(s\)/.test(err.message) && /"name" is required/.test(err.message) && /not found/.test(err.message),
  );
});

// The contract scripts/assemble.mjs relies on: buildCatalogue({ file, imageRoot,
// publicDir }) resolves to the entries, each with its derived image, and the
// assembly writes them to .build/ecosystem.json for src/pages/ecosystem.astro.
test('assemble runs the catalogue step and writes the hub data', async () => {
  const fs = await import('node:fs');
  const os = await import('node:os');
  const path = await import('node:path');
  const { fileURLToPath } = await import('node:url');
  const { assemble } = await import('../assemble.mjs');
  const fixture = path.join(path.dirname(fileURLToPath(import.meta.url)), 'fixtures', 'github');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ok-catalogue-'));
  fs.mkdirSync(path.join(dir, 'content'));
  const result = await assemble({ source: fixture, content: path.join(dir, 'content'), out: path.join(dir, '.build'), publicDir: path.join(dir, 'public') });
  assert.equal(result.repositories, 2);
  const eco = JSON.parse(fs.readFileSync(path.join(dir, '.build/ecosystem.json'), 'utf8'));
  assert.equal(eco.repositories[0].image, '/ecosystem/one.webp');
  assert.ok(eco.repositories[0].width > 0 && eco.repositories[0].height > 0);
  assert.equal(eco.repositories[1].docs, undefined, 'docs stays optional');
  const size = fs.statSync(path.join(dir, 'public/ecosystem/one.webp')).size;
  assert.ok(size > 0 && size <= 100 * 1024);
});

// FR-010: an unreadable image, a directory in place of an image, and malformed
// YAML each fail with a message that names the entry or the file.
const FIXTURES = new URL('./fixtures/catalogue/', import.meta.url).pathname;
const writeCatalogue = async (image) => {
  const fs = await import('node:fs');
  const os = await import('node:os');
  const path = await import('node:path');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ok-cat-'));
  const file = path.join(dir, 'ecosystem.yaml');
  fs.writeFileSync(
    file,
    `version: 1\nrepositories:\n  - id: broken\n    name: Broken\n    description: Bad image.\n    image: ${image}\n    image_alt: A picture.\n    github: https://github.com/open-kitty/broken\n`,
  );
  return { file, publicDir: path.join(dir, 'public') };
};

test('an unreadable image fails naming the entry', async () => {
  const { buildCatalogue } = await import('../catalogue.mjs');
  const { file, publicDir } = await writeCatalogue('assets/not-an-image.png');
  await assert.rejects(buildCatalogue({ file, imageRoot: FIXTURES, publicDir }), /repositories\[0\] \(broken\): image "assets\/not-an-image\.png" could not be read/);
});

test('a directory in place of an image fails validation, naming the entry', async () => {
  const { buildCatalogue } = await import('../catalogue.mjs');
  const { file, publicDir } = await writeCatalogue('assets/dir');
  await assert.rejects(buildCatalogue({ file, imageRoot: FIXTURES, publicDir }), /repositories\[0\] \(broken\): image "assets\/dir" not found \(or not a file\)/);
});

test('malformed YAML fails naming the file', async () => {
  const { buildCatalogue } = await import('../catalogue.mjs');
  const file = `${FIXTURES}malformed.yaml`;
  await assert.rejects(buildCatalogue({ file, imageRoot: FIXTURES, publicDir: '/tmp/unused' }), (err) => err.message.includes('malformed.yaml'));
});
