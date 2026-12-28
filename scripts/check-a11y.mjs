#!/usr/bin/env node
// @ts-check
/*
 * Accessibility check of the built site (site #2): axe on every published page, in
 * the light and the dark theme.
 *
 *   node scripts/check-a11y.mjs [dist]
 *
 * Serves the built site from a local static server, opens each page listed in the
 * sitemap in Chromium (Playwright), at a wide and a narrow viewport, sets the theme the way Starlight's theme picker
 * does, runs axe-core with the WCAG 2.0, 2.1 and 2.2 A and AA rules, and fails with
 * the page, theme, rule and nodes of every violation. Nothing leaves the machine:
 * every request to another origin (giscus.app included) is refused and counted, and
 * a page that tries one before the reader acts fails the check too.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const require = createRequire(import.meta.url);
const AXE_SOURCE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
// axe's experimental rules are not stable enough to gate a build. They are still run
// and printed, as notes, so a finding is seen, not hidden.
const EXPERIMENTAL = require('axe-core').getRules(['experimental']).map((r) => r.ruleId);

/*
 * Findings in chrome this site does not own, each named by rule and node, with the
 * reason. They are printed on every run and never hide another node or rule. Remove
 * an entry when its cause is fixed upstream.
 */
const UPSTREAM = [
  {
    rule: 'label-content-name-mismatch',
    target: 'button[data-open-modal=""]',
    reason:
      "Starlight's search button: its accessible name is \"Search\" (with aria-keyshortcuts), and axe counts the visible Ctrl K hint as label text. Starlight markup, rendered through Doc Kitty's header; reported upstream.",
  },
];
const THEMES = /** @type {const} */ (['light', 'dark']);
/** Wide (sidebar and TOC rail) and narrow (mobile menu): Starlight's chrome differs. */
const VIEWPORTS = [
  { width: 1280, height: 800 },
  { width: 390, height: 844 },
];
const SITE = 'https://open-kitty.github.io';

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
};

/** A static server over `root`, on a free local port. */
function serve(root) {
  const server = http.createServer((req, res) => {
    const url = new URL(req.url ?? '/', 'http://localhost');
    let file = path.join(root, decodeURIComponent(url.pathname));
    if (!file.startsWith(root)) return res.writeHead(403).end();
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!fs.existsSync(file)) return res.writeHead(404).end();
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

/** The site's page paths, from the sitemap the build wrote. */
function pagePaths(root) {
  const index = path.join(root, 'sitemap-index.xml');
  if (!fs.existsSync(index)) throw new Error(`[a11y] ${index} not found: build the site first`);
  const files = [...fs.readFileSync(index, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  const paths = files.flatMap((file) =>
    [...fs.readFileSync(path.join(root, file), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname),
  );
  return [...new Set(paths)].sort();
}

export async function checkA11y(root) {
  const server = /** @type {http.Server} */ (await serve(root));
  const { port } = /** @type {import('node:net').AddressInfo} */ (server.address());
  const origin = `http://127.0.0.1:${port}`;
  // CHROMIUM_PATH: a Chromium other than the one `npx playwright install` puts in place.
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  const failures = [];
  const notes = new Map();
  let checked = 0;
  try {
    for (const theme of THEMES) for (const viewport of VIEWPORTS) {
      const context = await browser.newContext({ colorScheme: theme, viewport });
      await context.addInitScript((t) => localStorage.setItem('starlight-theme', t), theme);
      // The built pages carry absolute links to the production site; serve those from here.
      await context.route('**/*', (route) => {
        const url = new URL(route.request().url());
        if (url.origin === origin) return route.continue();
        if (url.origin === SITE) return route.continue({ url: origin + url.pathname + url.search });
        failures.push(`${theme}: a request to ${url.origin} before the reader acted (${route.request().frame().url()})`);
        return route.abort();
      });
      const page = await context.newPage();
      for (const pathname of pagePaths(root)) {
        await page.goto(origin + pathname, { waitUntil: 'load' });
        const actual = await page.evaluate(() => document.documentElement.dataset.theme);
        if (actual !== theme) failures.push(`${pathname} (${theme}, ${viewport.width}px): the page rendered in ${actual}`);
        await page.addScriptTag({ content: AXE_SOURCE });
        const result = await page.evaluate(
          (tags) => /** @type {any} */ (window).axe.run(document, { runOnly: { type: 'tag', values: tags } }),
          TAGS,
        );
        for (const v of result.violations) {
          const known = UPSTREAM.find((u) => u.rule === v.id);
          if (known) {
            const own = v.nodes.filter((n) => n.target.join(' ') !== known.target);
            const note = `${v.id} on ${known.target}: ${known.reason}`;
            if (own.length < v.nodes.length) notes.set(note, (notes.get(note) ?? 0) + 1);
            if (own.length === 0) continue;
            v.nodes = own;
          }
          if (EXPERIMENTAL.includes(v.id)) {
            const note = `${v.id}: ${v.help} (${v.nodes.map((n) => n.target.join(' ')).join(', ')})`;
            notes.set(note, (notes.get(note) ?? 0) + 1);
            continue;
          }
          const nodes = v.nodes.slice(0, 5).map((n) => `      ${n.target.join(' ')}: ${n.failureSummary?.split('\n')[1]?.trim() ?? ''}`);
          failures.push(`${pathname} (${theme}, ${viewport.width}px): ${v.id} [${v.impact}] ${v.help}\n${nodes.join('\n')}`);
        }
        checked += 1;
      }
      await context.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
  return { checked, failures, notes };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = path.resolve(process.argv[2] ?? 'dist');
  const { checked, failures, notes } = await checkA11y(root);
  for (const [note, count] of notes) console.warn(`[a11y] note (not gating), ${count} page view(s): ${note}`);
  if (failures.length) {
    console.error(`[a11y] ${failures.length} problem(s) on ${checked} page view(s):\n${failures.map((f) => `  - ${f}`).join('\n')}`);
    process.exit(1);
  }
  console.log(`[a11y] axe (${TAGS.join(', ')}): no violations on ${checked} page view(s), light and dark, ${VIEWPORTS.map((v) => `${v.width}px`).join(' and ')}`);
}
