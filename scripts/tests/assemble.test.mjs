import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assemble } from '../assemble.mjs';
import { dropFirstH1, rewriteBody, routeOf } from '../rewrite.mjs';

const FIXTURE = path.join(path.dirname(fileURLToPath(import.meta.url)), 'fixtures', 'github');
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'ok-assemble-'));

function run(extra = {}) {
  const dir = tmp();
  const content = path.join(dir, 'content');
  fs.mkdirSync(content);
  const opts = { source: FIXTURE, content, out: path.join(dir, '.build'), publicDir: path.join(dir, 'public'), ...extra(content) };
  return { dir, opts };
}

test('routeOf maps targets to routes', () => {
  assert.equal(routeOf('README.md'), '/');
  assert.equal(routeOf('values.md'), '/values/');
});

test('dropFirstH1 removes only the leading H1', () => {
  assert.equal(dropFirstH1('# A\n\nBody\n# B\n'), 'Body\n# B\n');
  assert.equal(dropFirstH1('Body only\n'), 'Body only\n');
});

test('rewriteBody leaves fenced code alone', () => {
  const body = '```\n[x](a.md)\n```\n[y](a.md)\n';
  const out = rewriteBody(body, 'README.md', new Map([['a.md', '/a/']]), 'B/', () => '');
  assert.match(out, /```\n\[x\]\(a\.md\)\n```/);
  assert.match(out, /\[y\]\(\/a\/\)/);
});

test('assembles pulled pages with frontmatter and rewritten links', async () => {
  const { dir, opts } = run(() => ({}));
  await assemble(opts);
  const home = fs.readFileSync(path.join(dir, '.build/docs/README.md'), 'utf8');
  assert.match(home, /^---\nokf_version: "0\.2"\ntitle: "Open Kitty"/);
  assert.doesNotMatch(home, /^# Title/m, 'the leading H1 is dropped');
  assert.match(home, /\[creed\]\(\/values\/#serve\)/, 'a pulled page becomes its route, anchor kept');
  assert.match(home, /\[other\]\(https:\/\/github\.com\/open-kitty\/\.github\/blob\/main\/foundation\/OTHER\.md\)/);
  assert.match(home, /\[web\]\(https:\/\/example\.org\)/, 'absolute URLs untouched');
  assert.match(home, /<img src="\/foundation-assets\/assets\/pic\.png"/);
  assert.ok(fs.existsSync(path.join(dir, 'public/foundation-assets/assets/pic.png')));
  const creed = fs.readFileSync(path.join(dir, '.build/docs/values.md'), 'utf8');
  assert.match(creed, /\[home\]\(\/\)/);
  assert.ok(fs.existsSync(path.join(dir, '.build/ecosystem.json')), 'the hub data file is always written');
});

test('copies authored content and refuses a collision with a pulled page', async () => {
  const ok = run((content) => (fs.writeFileSync(path.join(content, 'extra.md'), 'x'), {}));
  await assemble(ok.opts);
  assert.ok(fs.existsSync(path.join(ok.dir, '.build/docs/extra.md')));
  const clash = run((content) => (fs.writeFileSync(path.join(content, 'values.md'), 'x'), {}));
  await assert.rejects(assemble(clash.opts), /values\.md exists in content\//);
});

test('fails when a manifest source is missing', async () => {
  const empty = tmp();
  const { opts } = run(() => ({ source: empty }));
  await assert.rejects(assemble(opts), /README\.md is missing/);
});
