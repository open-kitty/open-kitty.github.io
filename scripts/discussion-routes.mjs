// @ts-check
/*
 * Which discussion category each page's comments go to.
 *
 * Every page keeps the site default of astro.config.mjs (feedback.comments): the
 * Page comments category of this repository's Discussions, the org hub. The pages
 * listed in `pageRoutes` send their comments to another category instead.
 * scripts/assemble.mjs writes that route into the page's frontmatter as Doc Kitty's
 * per-page override (`feedback.comments.category` and `categoryId`, ADR-0094), for
 * pages pulled in from open-kitty/.github and for pages in content/ alike, and adds
 * the category's note to the end of the page. This file is the one place the
 * routing is configured: a page in content/ does not set `feedback` itself.
 *
 * The term stays the default, `open-kitty.github.io:<slug>`, so a page that moves
 * between categories gets a new thread in the new one. Before re-routing a page
 * whose thread already has comments, pin the thread by number instead (`number`
 * below), so that it is kept.
 */

/**
 * @typedef {{
 *   category: string,
 *   categoryId: string,
 *   url: string,
 *   label: string,
 *   note: (page: { source?: string, url: string, label: string }) => string,
 * }} DiscussionCategory
 */

/** The hub's categories that pages are routed to. Node ids come from https://giscus.app. */
/** @type {Record<string, DiscussionCategory>} */
export const categories = {
  governance: {
    category: 'Governance',
    // From giscus.app, given by the Operator on 28 December 2026.
    categoryId: 'DIC_kwDOWYIjyc4DOgE5',
    url: 'https://github.com/orgs/open-kitty/discussions/categories/governance',
    // The text of the link to the category, shown right under "Discussing this page".
    label: 'Governance discussions',
    note: ({ source, url, label }) =>
      [
        `Comments on this page are public. They go to the ${label} of the Open Kitty community, linked above: question the page, propose a change or raise an objection there.`,
        '',
        `A discussion does not change this page or the commitments it records. A change is adopted by consent, as [how we govern ourselves](/governance/#where-we-deliberate) describes, and is then made in ${
          source ? `[the page's source](${source})` : 'the page itself'
        }, where it can be found.`,
        '',
      ].join('\n'),
  },
};

/**
 * Page routes, by target path under the docs tree (as in pages.manifest.mjs, or the
 * file name in content/). `number` pins an existing discussion instead of the term.
 *
 * @type {Record<string, { category: keyof typeof categories, number?: number, extra?: string }>}
 */
export const pageRoutes = {
  'governance.md': { category: 'governance' },
  'values.md': { category: 'governance' },
  'code-of-conduct.md': {
    category: 'governance',
    extra:
      "Do not raise an incident in a discussion thread: discussions are public. Report it privately or with GitHub's Report content, as [how to report](/code-of-conduct/#how-to-report) describes.",
  },
  'foundations.md': { category: 'governance' },
  'ways-of-working.md': { category: 'governance' },
  'contributing.md': { category: 'governance' },
  'security.md': {
    category: 'governance',
    extra:
      'Do not report a vulnerability in a discussion thread: discussions are public. Report it privately, as [reporting a vulnerability](/security/#reporting-a-vulnerability) describes.',
  },
};

/**
 * The `feedback` frontmatter for a routed page, or undefined for a page that keeps
 * the site default.
 *
 * @param {string} target
 */
export function feedbackFor(target) {
  const route = pageRoutes[target];
  if (!route) return undefined;
  const { category, categoryId } = categories[route.category];
  return { comments: { category, categoryId, ...(route.number ? { number: route.number } : {}) } };
}

/**
 * The note added to the end of a routed page, or '': a "Discussing this page"
 * section. A page's extra warning comes first (the code of conduct's: never raise
 * an incident in public), then the link to the page's category (its URL and name
 * come from `categories` only), then the category's note, which says the
 * comments are public and that a discussion does not change the page. The link
 * appears once, so the machine-readable copies carry one link line.
 *
 * @param {string} target
 * @param {{ source?: string }} page the page's source document on GitHub, for a pulled page
 */
export function noteFor(target, page = {}) {
  const route = pageRoutes[target];
  if (!route) return '';
  const { url, label, note } = categories[route.category];
  // Plain Markdown, a paragraph of its own: the OKF export and the page data carry
  // this text as written, so no HTML or styling hook goes into it. The site
  // stylesheet presents the paragraph that follows the heading as the action.
  const link = `[${label}](${url})`;
  const extra = route.extra ? `> [!IMPORTANT]\n> ${route.extra}\n\n` : '';
  return `\n## Discussing this page\n\n${extra}${link}\n\n${note({ ...page, url, label })}`;
}
