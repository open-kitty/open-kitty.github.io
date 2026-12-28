// @ts-check
/*
 * Link and heading rewriting for pages pulled in from open-kitty/.github.
 * Pure functions: no file system access, so they are unit-tested directly.
 */
import path from 'node:path';
import { parse } from 'yaml';

/** The frontmatter keys a page in open-kitty/.github may set for the site. */
const SOURCE_KEYS = new Set(['description']);

/**
 * Split a source page into its own frontmatter and its body. A page in
 * open-kitty/.github may carry a leading YAML block with the site metadata that
 * belongs to the page (its `description`); any other key is refused, so nothing is
 * silently ignored.
 *
 * @param {string} text
 * @param {string} source the page's path in .github, for messages
 * @returns {{ data: { description?: string }, body: string }}
 */
export function splitSourceFrontmatter(text, source) {
  // A byte-order mark, an empty block and a block that ends the file are frontmatter too.
  const match = /^\uFEFF?---\r?\n(?:([\s\S]*?)\r?\n)?---[ \t]*(?:\r?\n|$)/.exec(text);
  if (!match) return { data: {}, body: text.replace(/^\uFEFF/, '') };
  const data = parse(match[1] ?? '') ?? {};
  if (typeof data !== 'object' || Array.isArray(data)) throw new Error(`[assemble] ${source}: frontmatter is not a mapping`);
  for (const [key, value] of Object.entries(data)) {
    if (!SOURCE_KEYS.has(key)) throw new Error(`[assemble] ${source}: frontmatter key "${key}" is not one the site reads (${[...SOURCE_KEYS].join(', ')})`);
    if (typeof value !== 'string' || !value.trim()) throw new Error(`[assemble] ${source}: frontmatter "${key}" must be non-empty text`);
  }
  return { data, body: text.slice(match[0].length).replace(/^(?:[ \t]*\r?\n)*/, '') };
}

/** Route of a docs-tree target: README.md -> '/', values.md -> '/values/'. */
export function routeOf(target) {
  const noExt = target.replace(/\.md$/, '');
  if (noExt === 'README') return '/';
  return `/${noExt.replace(/\/README$/, '')}/`;
}

/** Remove the first level-1 ATX heading (and one blank line after it). */
export function dropFirstH1(body) {
  return body.replace(/^(?:[ \t]*\n)*# [^\n]*\n(?:[ \t]*\n)?/, '');
}

const isExternal = (href) => /^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(href);

/**
 * Rewrite one href found in `source` (a path relative to the .github root).
 * @param {string} href
 * @param {string} source
 * @param {Map<string, string>} routes source path -> site route, for pulled pages
 * @param {string} blobBase URL prefix for files that are not pulled in
 * @param {(assetPath: string) => string} onAsset called for image assets; returns the site URL
 * @param {boolean} isImage
 */
export function rewriteHref(href, source, routes, blobBase, onAsset, isImage = false) {
  // A source file may link a pulled page absolutely, as the organisation's community-health files do so that the
  // link also works where GitHub shows them in another repository. On the site, that link goes to the page's route.
  if (!isImage && blobBase && href.startsWith(blobBase)) {
    const [pathPart, ...hashParts] = href.slice(blobBase.length).split('#');
    const route = routes.get(path.posix.normalize(pathPart));
    if (route) return route + (hashParts.length ? `#${hashParts.join('#')}` : '');
    return href;
  }
  if (isExternal(href)) return href;
  const [pathPart, ...hashParts] = href.split('#');
  const hash = hashParts.length ? `#${hashParts.join('#')}` : '';
  const resolved = path.posix.normalize(path.posix.join(path.posix.dirname(source), pathPart));
  if (resolved.startsWith('..')) throw new Error(`[assemble] ${source}: link "${href}" leaves the repository`);
  if (isImage) return onAsset(resolved) + hash;
  const route = routes.get(resolved);
  if (route) return route + hash;
  return blobBase + resolved + hash;
}

/**
 * Rewrite Markdown links/images and HTML src/href attributes in a body.
 * Fenced code blocks are left untouched.
 */
export function rewriteBody(body, source, routes, blobBase, onAsset) {
  const parts = body.split(/(^```[\s\S]*?^```[^\n]*$)/m);
  return parts
    .map((part, i) => {
      if (i % 2 === 1) return part; // a fenced block
      return part
        .replace(/(!?)\[([^\]]*)\]\(([^)\s]+)(\s+"[^"]*")?\)/g, (_m, bang, text, href, title = '') =>
          `${bang}[${text}](${rewriteHref(href, source, routes, blobBase, onAsset, bang === '!')}${title})`,
        )
        .replace(/<(img|a)\b([^>]*?)\s(src|href)="([^"]+)"/g, (_m, tag, before, attr, href) =>
          `<${tag}${before} ${attr}="${rewriteHref(href, source, routes, blobBase, onAsset, tag === 'img')}"`,
        );
    })
    .join('');
}

/**
 * Serialise a flat frontmatter object as YAML. Strings are quoted, booleans stay
 * booleans, and an object is written as JSON, which is YAML too.
 */
export function frontmatter(fields) {
  const lines = Object.entries(fields)
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .map(([k, v]) => `${k}: ${JSON.stringify(typeof v === 'object' || typeof v === 'boolean' ? v : String(v))}`);
  return `---\n${lines.join('\n')}\n---\n\n`;
}
