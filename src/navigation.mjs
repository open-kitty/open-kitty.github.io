// @ts-check
/*
 * The site's sidebar, written by hand. The site has a handful of pages, and the
 * ecosystem hub (src/pages/ecosystem.astro) is a route rather than a docs entry,
 * so the generated sidebar could not list it. A slug is the page's path under
 * DOCS_DIR without `.md`.
 */

/** Where scripts/assemble.mjs writes the docs tree. MUST equal the loader base. */
export const DOCS_DIR = '.build/docs';

export const sidebar = [
  { label: 'Home', slug: '' },
  { label: 'Ecosystem', link: '/ecosystem/' },
  { label: 'What is next', slug: 'whats-next' },
  { label: 'Changelog', slug: 'changelog' },
  {
    label: 'Take part',
    items: [
      { label: 'Community', slug: 'community' },
      { label: 'Contributing', slug: 'contributing' },
      { label: 'Getting help', slug: 'support' },
      { label: 'Security', slug: 'security' },
      { label: 'Accessibility', slug: 'accessibility' },
    ],
  },
  {
    label: 'About',
    items: [
      { label: 'Values', slug: 'values' },
      { label: 'Ways of working', slug: 'ways-of-working' },
      { label: 'Foundations', slug: 'foundations' },
      { label: 'Governance', slug: 'governance' },
      { label: 'Code of Conduct', slug: 'code-of-conduct' },
      { label: 'History', slug: 'history' },
    ],
  },
  { label: 'Acknowledgements', slug: 'acknowledgements' },
];

/** The organisation's public discussions: the community's forum (see content/community.md). */
export const DISCUSSIONS_URL = 'https://github.com/orgs/open-kitty/discussions';
