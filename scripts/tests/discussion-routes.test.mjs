import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assemble } from '../assemble.mjs';
import { categories, feedbackFor, noteFor, pageRoutes } from '../discussion-routes.mjs';
import { pulledPages } from '../pages.manifest.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..', '..');
const FIXTURE = path.join(HERE, 'fixtures', 'github');

function run(authored = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ok-routes-'));
  const content = path.join(dir, 'content');
  fs.mkdirSync(content);
  for (const [name, text] of Object.entries(authored)) fs.writeFileSync(path.join(content, name), text);
  return { dir, opts: { source: FIXTURE, content, out: path.join(dir, '.build'), publicDir: path.join(dir, 'public') } };
}

const page = (fm) => `---\ntitle: "T"\ndescription: "D"\ndoc_status: active\nupdated: 2026-12-28T00:00:00Z\nkind: Explanation\n${fm}---\n\nBody.\n`;

test('every routed page is a page of this site', () => {
  const authored = new Set(fs.readdirSync(path.join(ROOT, 'content')));
  const pulled = new Set(pulledPages.map((p) => p.target));
  for (const target of Object.keys(pageRoutes)) {
    assert.ok(authored.has(target) || pulled.has(target), `${target} is routed but is not in content/ or pages.manifest.mjs`);
  }
});

test('every route names a known category with a giscus node id', () => {
  for (const route of Object.values(pageRoutes)) {
    const category = categories[route.category];
    assert.ok(category, `unknown category ${route.category}`);
    assert.match(category.categoryId, /^DIC_[A-Za-z0-9_-]+$/);
  }
});

test('a page that is not routed keeps the site default', () => {
  assert.equal(feedbackFor('history.md'), undefined);
  assert.equal(noteFor('history.md'), '');
  assert.equal(feedbackFor('community.md'), undefined, 'the community page keeps its Page comments thread (#18)');
});

test('a pulled page carries its route and note, and links its source', async () => {
  const { dir, opts } = run();
  await assemble(opts);
  const text = fs.readFileSync(path.join(dir, '.build/docs/governance.md'), 'utf8');
  const fm = text.split('\n---\n')[0];
  assert.match(fm, /^feedback: \{"comments":\{"category":"Governance","categoryId":"[^"]+"\}\}$/m);
  assert.match(text, /## Discussing this page/);
  assert.match(text, /does not change this page or the commitments it records/);
  assert.match(text, /\[the page's source\]\(https:\/\/github\.com\/open-kitty\/\.github\/blob\/main\/foundation\/GOVERNANCE\.md\)/);
  const history = fs.readFileSync(path.join(dir, '.build/docs/history.md'), 'utf8');
  assert.doesNotMatch(history, /^feedback:/m);
  assert.doesNotMatch(history, /Discussing this page/);
  const coc = fs.readFileSync(path.join(dir, '.build/docs/code-of-conduct.md'), 'utf8');
  assert.match(coc, /Do not raise an incident in a discussion thread/);
  assert.match(coc, /Report content/);
});

test('an authored page gets its route in its frontmatter, and may not set its own', async () => {
  const ok = run({ 'foundations.md': page(''), 'extra.md': page('') });
  await assemble(ok.opts);
  const text = fs.readFileSync(path.join(ok.dir, '.build/docs/foundations.md'), 'utf8');
  assert.match(text, /\nkind: Explanation\nfeedback: \{"comments":\{"category":"Governance"/);
  assert.match(text, /Body\.\n\n## Discussing this page/);
  assert.match(text, /made in \[the page's source\]\(https:\/\/github\.com\/open-kitty\/open-kitty\.github\.io\/blob\/main\/content\/foundations\.md\)/);
  assert.doesNotMatch(fs.readFileSync(path.join(ok.dir, '.build/docs/extra.md'), 'utf8'), /feedback/);
  const clash = run({ 'foundations.md': page('feedback: false\n') });
  await assert.rejects(assemble(clash.opts), /sets feedback; its route belongs in scripts\/discussion-routes\.mjs/);
});

test('a routed page opens "Discussing this page" with a link to its category, from the routes only', () => {
  for (const [target, route] of Object.entries(pageRoutes)) {
    const { url, label } = categories[route.category];
    const note = noteFor(target, { source: 'https://example.org/src.md' });
    const lines = note.trim().split('\n');
    assert.equal(lines[0], '## Discussing this page', target);
    // Right under the heading, or right after the page's extra warning.
    const linkLine = lines.findIndex((l) => l.startsWith('['));
    assert.equal(lines[linkLine], `[${label}](${url})`, `${target}: the category link is a line of its own`);
    if (route.extra) assert.ok(lines.findIndex((l) => l.includes(route.extra)) < linkLine, `${target}: the warning comes before the link`);
    else assert.equal(linkLine, 2, `${target}: the category link comes right under the heading`);
    assert.ok(note.indexOf('Comments on this page are public') > note.indexOf(url), `${target}: the public disclosure follows the link`);
    assert.equal(note.split(url).length - 1, 1, `${target}: the category is linked once`);
    assert.match(note, /does not change this page or the commitments it records/, target);
    assert.doesNotMatch(note, /<[a-z]/i, `${target}: flat Markdown, no HTML, so the machine-readable copies stay clean`);
    assert.equal((note.match(/https:\/\/github\.com\/orgs\/open-kitty\/discussions\/categories\/[a-z-]+/g) ?? []).every((u) => u === url), true, `${target}: every category link is the route's`);
  }
});
