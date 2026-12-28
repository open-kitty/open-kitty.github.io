#!/usr/bin/env node
// @ts-check
/*
 * Assemble the site's docs tree.
 *
 *   node scripts/assemble.mjs [--source <.github checkout>] [--catalogue <ecosystem.yaml>]
 *
 * Inputs:
 *   --source     a read-only checkout of open-kitty/.github (default: .github-content)
 *   content/     the pages authored in this repository
 *   art/chapters/ the chapter-art masters (copied to .build/docs/chapter-art/)
 *   --catalogue  the ecosystem catalogue (default: <source>/ecosystem.yaml)
 *
 * Outputs (all generated, all gitignored):
 *   .build/docs/              the docs tree the site renders
 *   .build/ecosystem.json     the validated catalogue, for src/pages/ecosystem.astro
 *   .build/social-preview.png the site's share image, sized for the card (src/theme.mjs)
 *   public/foundation-assets/ images referenced by pulled-in pages
 *   public/ecosystem/         the catalogue's card images, resized
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';
import { feedbackFor, noteFor } from './discussion-routes.mjs';
import { CHAPTER_ART, pulledPages, SOURCE_REPO_BLOB } from './pages.manifest.mjs';
import { writeShareImage } from './share-image.mjs';
import { dropFirstH1, frontmatter, rewriteBody, routeOf, splitSourceFrontmatter } from './rewrite.mjs';

/** This repository on GitHub, where a page in content/ is changed. */
const SITE_REPO_BLOB = 'https://github.com/open-kitty/open-kitty.github.io/blob/main/';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** The last commit date of a file in a git checkout, or undefined. */
function lastCommitDate(repo, file) {
  try {
    const out = execFileSync('git', ['-C', repo, 'log', '-1', '--format=%cI', '--', file], { encoding: 'utf8' }).trim();
    return out ? new Date(out).toISOString() : undefined;
  } catch {
    return undefined;
  }
}

function copyTree(from, to, only = () => true) {
  if (!fs.existsSync(from)) return [];
  const written = [];
  for (const entry of fs.readdirSync(from, { withFileTypes: true, recursive: true })) {
    if (!entry.isFile() || !only(entry.name)) continue;
    const abs = path.join(entry.parentPath, entry.name);
    const rel = path.relative(from, abs);
    fs.mkdirSync(path.dirname(path.join(to, rel)), { recursive: true });
    fs.copyFileSync(abs, path.join(to, rel));
    written.push(rel.split(path.sep).join('/'));
  }
  return written;
}

/**
 * Give an authored page its discussion route (scripts/discussion-routes.mjs): the
 * `feedback` frontmatter and the note at the end. A routed page must not set
 * `feedback` itself, so that the route has one home.
 *
 * @param {string} file the written page
 * @param {string} target its path under the docs tree
 */
function routeAuthored(file, target) {
  const feedback = feedbackFor(target);
  if (!feedback) return;
  const text = fs.readFileSync(file, 'utf8');
  const match = /^---\n([\s\S]*?)\n---\n/.exec(text);
  if (!match) throw new Error(`[assemble] content/${target} has no frontmatter to carry its discussion route`);
  if (/^feedback:/m.test(match[1])) {
    throw new Error(`[assemble] content/${target} sets feedback; its route belongs in scripts/discussion-routes.mjs`);
  }
  const head = `---\n${match[1]}\nfeedback: ${JSON.stringify(feedback)}\n---\n`;
  const body = text.slice(match[0].length).replace(/\s*$/, '\n');
  fs.writeFileSync(file, head + body + noteFor(target, { source: `${SITE_REPO_BLOB}content/${target}` }));
}

/**
 * @param {{ source: string, content: string, out: string, publicDir: string, catalogue?: string, art?: string, now?: Date }} opts
 */
export async function assemble({ source, content, out, publicDir, catalogue, art = path.join(ROOT, 'art', 'chapters'), now = new Date() }) {
  if (!fs.existsSync(source)) throw new Error(`[assemble] source checkout not found: ${source}`);
  const docs = path.join(out, 'docs');
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(docs, { recursive: true });

  const authored = new Set(copyTree(content, docs));
  // The chapter-art masters (images only: their README is not a page), below the
  // docs tree, for pages' `title_backdrop.src`.
  copyTree(art, path.join(docs, CHAPTER_ART), (name) => /\.(png|jpe?g|webp|avif)$/i.test(name));
  const routes = new Map(pulledPages.map((p) => [p.source, routeOf(p.target)]));
  const assetsOut = path.join(publicDir, 'foundation-assets');
  fs.rmSync(assetsOut, { recursive: true, force: true });

  for (const page of pulledPages) {
    const abs = path.join(source, page.source);
    if (!fs.existsSync(abs)) throw new Error(`[assemble] ${page.source} is missing from ${source}`);
    if (authored.has(page.target)) {
      throw new Error(`[assemble] ${page.target} exists in content/ and is also pulled in from ${page.source}`);
    }
    const onAsset = (assetPath) => {
      const from = path.join(source, assetPath);
      if (!fs.existsSync(from)) throw new Error(`[assemble] ${page.source}: image ${assetPath} not found`);
      const to = path.join(assetsOut, assetPath);
      fs.mkdirSync(path.dirname(to), { recursive: true });
      fs.copyFileSync(from, to);
      return `/foundation-assets/${assetPath}`;
    };
    const own = splitSourceFrontmatter(fs.readFileSync(abs, 'utf8'), page.source);
    const body = rewriteBody(dropFirstH1(own.body), page.source, routes, SOURCE_REPO_BLOB, onAsset);
    const fields = {
      okf_version: page.target === 'README.md' ? '0.2' : undefined,
      title: page.title,
      // The page's own description in .github wins; the manifest's is the fallback.
      description: own.data.description ?? page.description,
      doc_status: 'active',
      updated: lastCommitDate(source, page.source) ?? now.toISOString(),
      kind: page.kind,
      resource: SOURCE_REPO_BLOB + page.source,
      feedback: feedbackFor(page.target),
    };
    // The manifest may add page-level frontmatter, never replace what the assembly owns.
    for (const key of Object.keys(page.frontmatter ?? {})) {
      if (key in fields) throw new Error(`[assemble] ${page.target}: manifest frontmatter may not set ${key}`);
    }
    const fm = frontmatter({ ...fields, ...page.frontmatter });
    const note = noteFor(page.target, { source: SOURCE_REPO_BLOB + page.source });
    fs.writeFileSync(path.join(docs, page.target), fm + (note ? body.replace(/\s*$/, '\n') + note : body));
  }

  // After the collision checks above: an authored page that clashes is refused first.
  for (const target of authored) routeAuthored(path.join(docs, target), target);

  // The ecosystem catalogue step (scripts/catalogue.mjs) runs when that module is
  // present. It validates the catalogue, derives the hub images and writes the
  // data src/pages/ecosystem.astro renders.
  let repositories = [];
  const catalogueModule = path.join(path.dirname(fileURLToPath(import.meta.url)), 'catalogue.mjs');
  if (fs.existsSync(catalogueModule)) {
    const { buildCatalogue } = await import(catalogueModule);
    const cataloguePath = catalogue ?? path.join(source, 'ecosystem.yaml');
    repositories = await buildCatalogue({ file: cataloguePath, imageRoot: source, publicDir });
  }
  fs.writeFileSync(path.join(out, 'ecosystem.json'), JSON.stringify({ repositories }, null, 2));
  await writeShareImage({ source, out: path.join(out, 'social-preview.png') });
  return { pages: pulledPages.length + authored.size, repositories: repositories.length };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { values } = parseArgs({ options: { source: { type: 'string' }, catalogue: { type: 'string' } } });
  try {
    const result = await assemble({
      source: path.resolve(values.source ?? path.join(ROOT, '.github-content')),
      content: path.join(ROOT, 'content'),
      out: path.join(ROOT, '.build'),
      publicDir: path.join(ROOT, 'public'),
      catalogue: values.catalogue ? path.resolve(values.catalogue) : undefined,
    });
    console.log(`[assemble] ${result.pages} page(s), ${result.repositories} catalogue entr${result.repositories === 1 ? 'y' : 'ies'}`);
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  }
}
