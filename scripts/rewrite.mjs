// @ts-check
/*
 * Link and heading rewriting for pages pulled in from open-kitty/.github.
 * Pure functions: no file system access, so they are unit-tested directly.
 */
import path from 'node:path';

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

/** Serialise a flat frontmatter object (strings only) as YAML, quoting every value. */
export function frontmatter(fields) {
  const lines = Object.entries(fields)
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    // An object (a page's `feedback` route) is written as JSON, which is YAML too.
    .map(([k, v]) => `${k}: ${JSON.stringify(typeof v === 'object' ? v : String(v))}`);
  return `---\n${lines.join('\n')}\n---\n\n`;
}
