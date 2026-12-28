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

test('rewriteBody sends an absolute link to a pulled page to its route, and keeps other absolute links', () => {
  const blob = 'https://github.com/open-kitty/.github/blob/main/';
  const routes = new Map([['CODE_OF_CONDUCT.md', '/code-of-conduct/']]);
  const body = `[a](${blob}CODE_OF_CONDUCT.md#how-to-report) [b](${blob}DCO) [c](https://example.org/x)`;
  assert.equal(
    rewriteBody(body, 'CONTRIBUTING.md', routes, blob, (p) => p),
    `[a](/code-of-conduct/#how-to-report) [b](${blob}DCO) [c](https://example.org/x)`,
  );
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

test('writes the share image at the card size, the preview whole', async () => {
  const { default: sharp } = await import('sharp');
  const { dir, opts } = run(() => ({}));
  await assemble(opts);
  const out = path.join(dir, '.build/social-preview.png');
  const { width, height } = await sharp(out).metadata();
  assert.deepEqual({ width, height }, { width: 1200, height: 630 }, 'pre-sized, so the toolkit crop is a no-op');
  // The fixture preview is 128x64 (2:1) with a coloured edge on each side: red top,
  // blue bottom, green left, yellow right. Fitted whole, it fills the width (scaled
  // to 1200x600) and is padded 15 rows top and bottom by repeating its edge rows.
  const { data, info } = await sharp(out).raw().toBuffer({ resolveWithObject: true });
  const px = (x, y) => [...data.subarray((y * info.width + x) * info.channels, (y * info.width + x) * info.channels + 3)];
  const near = (a, b) => a.every((v, i) => Math.abs(v - b[i]) < 60);
  assert.ok(near(px(600, 0), [255, 0, 0]) && near(px(600, 14), [255, 0, 0]), 'the top padding repeats the red top edge');
  assert.ok(near(px(600, 629), [0, 0, 255]) && near(px(600, 615), [0, 0, 255]), 'the bottom padding repeats the blue bottom edge');
  assert.ok(near(px(0, 315), [0, 255, 0]), 'the left edge is kept: nothing cropped');
  assert.ok(near(px(1199, 315), [255, 255, 0]), 'the right edge is kept: nothing cropped');
  assert.ok(near(px(600, 315), [128, 128, 128]), 'the middle is the image');
});

test('refuses a missing site social preview', async () => {
  const src = tmp();
  fs.cpSync(FIXTURE, src, { recursive: true });
  fs.rmSync(path.join(src, 'assets/repositories'), { recursive: true });
  const { opts } = run(() => ({ source: src }));
  await assert.rejects(assemble(opts), /site social preview .* is missing/);
});

test('writes manifest page frontmatter, booleans as booleans', async () => {
  const { dir, opts } = run(() => ({}));
  await assemble(opts);
  const home = fs.readFileSync(path.join(dir, '.build/docs/README.md'), 'utf8');
  assert.match(home, /^tableOfContents: false$/m);
  const creed = fs.readFileSync(path.join(dir, '.build/docs/values.md'), 'utf8');
  assert.doesNotMatch(creed, /tableOfContents/, 'only the pages that select it');
});

test("a source page's own frontmatter description wins over the manifest, and is not copied into the body", async () => {
  const src = tmp();
  fs.cpSync(FIXTURE, src, { recursive: true });
  const gov = path.join(src, 'foundation/GOVERNANCE.md');
  // The shape open-kitty/.github uses: a block holding only a quoted description, a
  // blank line, then the page's H1.
  assert.match(fs.readFileSync(gov, 'utf8'), /^# Gov\n/, 'the fixture page opens with its H1');
  fs.writeFileSync(gov, `---\ndescription: "How we govern: in brief."\n---\n\n${fs.readFileSync(gov, 'utf8')}`);
  const { dir, opts } = run(() => ({ source: src }));
  await assemble(opts);
  const text = fs.readFileSync(path.join(dir, '.build/docs/governance.md'), 'utf8');
  assert.match(text, /^description: "How we govern: in brief\."$/m);
  assert.equal(text.match(/^---$/gm).length, 2, 'one frontmatter block only');
  const body = text.split('\n---\n').slice(1).join('\n---\n');
  assert.doesNotMatch(body, /^# Gov$/m, 'the H1 after the block is still dropped (the frame renders the title)');
  assert.doesNotMatch(body, /description:/, 'the source block is not published as page text');
  assert.match(body, /^\s*\[creed\]\(\/values\/\)/, 'the body starts where the page text starts');
  const creed = fs.readFileSync(path.join(dir, '.build/docs/values.md'), 'utf8');
  assert.match(creed, /^description: "The principles we want/m, 'without its own, the manifest description stays');
});

test('refuses a source frontmatter key the site does not read', async () => {
  const src = tmp();
  fs.cpSync(FIXTURE, src, { recursive: true });
  const gov = path.join(src, 'foundation/GOVERNANCE.md');
  fs.writeFileSync(gov, `---\ntitle: Other\n---\n\n${fs.readFileSync(gov, 'utf8')}`);
  const { opts } = run(() => ({ source: src }));
  await assert.rejects(assemble(opts), /GOVERNANCE\.md: frontmatter key "title" is not one the site reads/);
});

test('reads source frontmatter after a byte-order mark, an empty block, and one that ends the file', async () => {
  const { splitSourceFrontmatter } = await import('../rewrite.mjs');
  assert.deepEqual(splitSourceFrontmatter('\uFEFF---\ndescription: "D"\n---\n\n# T\n', 'x.md'), { data: { description: 'D' }, body: '# T\n' });
  assert.deepEqual(splitSourceFrontmatter('---\n---\n# T\n', 'x.md'), { data: {}, body: '# T\n' });
  assert.deepEqual(splitSourceFrontmatter('---\ndescription: "D"\n---', 'x.md'), { data: { description: 'D' }, body: '' });
  assert.deepEqual(splitSourceFrontmatter('\uFEFF# T\n', 'x.md'), { data: {}, body: '# T\n' });
  assert.equal(splitSourceFrontmatter('# T\n\n---\n\nnot frontmatter\n', 'x.md').body, '# T\n\n---\n\nnot frontmatter\n', 'a later rule is body text');
});

test('refuses manifest frontmatter that would replace what the assembly writes', async () => {
  const { pulledPages } = await import('../pages.manifest.mjs');
  const home = pulledPages.find((p) => p.target === 'README.md');
  const saved = home.frontmatter;
  home.frontmatter = { ...saved, title: 'Other' };
  try {
    const { opts } = run(() => ({}));
    await assert.rejects(assemble(opts), /README\.md: manifest frontmatter may not set title/);
  } finally {
    home.frontmatter = saved;
  }
});

test('copies the chapter-art images below the docs tree, and not their README', async () => {
  const art = tmp();
  fs.writeFileSync(path.join(art, 'governance-header.png'), 'png');
  fs.writeFileSync(path.join(art, 'README.md'), '# Credit\n');
  const { dir, opts } = run(() => ({ art }));
  await assemble(opts);
  const out = path.join(dir, '.build/docs/chapter-art');
  assert.deepEqual(fs.readdirSync(out), ['governance-header.png'], 'the credit README would become a page');
});

test("writes a pulled page's title_backdrop from the manifest: an object for page art, true for the default, none on a plain page", async () => {
  const { pulledPages } = await import('../pages.manifest.mjs');
  const { dir, opts } = run(() => ({}));
  await assemble(opts);
  const gov = fs.readFileSync(path.join(dir, '.build/docs/governance.md'), 'utf8');
  const line = gov.split('\n').find((l) => l.startsWith('title_backdrop:'));
  const { parse } = await import('yaml');
  assert.deepEqual(parse(line).title_backdrop, pulledPages.find((p) => p.target === 'governance.md').frontmatter.title_backdrop);
  const creed = fs.readFileSync(path.join(dir, '.build/docs/values.md'), 'utf8');
  assert.match(creed, /^title_backdrop: true$/m, 'the default art is written as a boolean');
  const history = fs.readFileSync(path.join(dir, '.build/docs/history.md'), 'utf8');
  assert.doesNotMatch(history, /title_backdrop/, 'a plain page carries no title_backdrop');
});

test("every chapter art a page selects is a master in art/chapters (a missing one only warns at build), and no page also sets hero_image", async () => {
  const { parse } = await import('yaml');
  const { CHAPTER_ART, pulledPages } = await import('../pages.manifest.mjs');
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
  for (const p of pulledPages) {
    assert.ok(!(p.frontmatter?.title_backdrop && p.frontmatter?.hero_image), `${p.target}: hero_image and title_backdrop together`);
  }
  const selections = pulledPages.map((p) => [p.target, p.frontmatter?.title_backdrop]);
  for (const file of fs.readdirSync(path.join(root, 'content')).filter((f) => f.endsWith('.md'))) {
    const fm = /^---\n([\s\S]*?)\n---/.exec(fs.readFileSync(path.join(root, 'content', file), 'utf8'));
    const data = fm ? parse(fm[1]) : {};
    assert.ok(!(data.title_backdrop && data.hero_image), `content/${file}: hero_image and title_backdrop together`);
    selections.push([file, data.title_backdrop]);
  }
  let pageArt = 0;
  for (const [page, backdrop] of selections) {
    if (backdrop === undefined || backdrop === true) continue;
    const prefix = `./${CHAPTER_ART}/`;
    assert.ok(backdrop.src.startsWith(prefix), `${page}: title_backdrop.src should start with ${prefix}`);
    assert.ok(fs.existsSync(path.join(root, 'art/chapters', backdrop.src.slice(prefix.length))), `${page}: ${backdrop.src} is not in art/chapters`);
    pageArt += 1;
  }
  assert.ok(pageArt >= 2, 'governance and ways of working carry their own art');
});
