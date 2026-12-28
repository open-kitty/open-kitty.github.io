// @ts-check
import { defineConfig } from 'astro/config';
import { defineDocKittyIntegrations } from '@open-kitty/doc-toolkit/config';
import { DISCUSSIONS_URL, DOCS_DIR, sidebar } from './src/navigation.mjs';
import { siteTheme } from './src/theme.mjs';

// The organisation site is served at the root of open-kitty.github.io, so BASE is
// '' (not '/': see the toolkit's note on redirect targets). Project sites keep
// their own /<repo>/ paths; this site never publishes a top-level path named
// after a repository (scripts/check-reserved-paths.mjs).
const SITE = process.env.DK_SITE ?? 'https://open-kitty.github.io';
const BASE = process.env.DK_BASE ?? '';

export default defineConfig({
  site: SITE,
  base: BASE,
  integrations: defineDocKittyIntegrations({
    title: 'Open Kitty',
    description:
      'Open Kitty: an independent open-source initiative making working life better. Purpose, values, ways of working, history and a map of the ecosystem.',
    // MUST equal the site `base` above.
    base: BASE,
    // Written by scripts/assemble.mjs; MUST equal the loader base in src/content.config.ts.
    docsDir: DOCS_DIR,
    sidebar,
    // A header link to the forum: Starlight shows it beside the search on wide
    // screens and at the foot of the mobile menu, next to the sidebar's Community entry.
    social: [{ icon: 'comment-alt', label: 'Community discussions', href: DISCUSSIONS_URL }],
    // The Open Kitty look (@open-kitty/design: the shield as logo and favicon, and its
    // typefaces), layered with this site's share image, stylesheet and band (src/theme.mjs).
    theme: siteTheme,
    // The footer's two groups of machine-readable links (Doc Kitty 0.11.0 headings).
    footer: {
      machineEntryPoints: { label: 'Site resources' },
      pageFormats: { label: 'This page as data' },
    },
    markua: true,
    print: true,
    githubAlerts: true,
    indexBasename: ['README'],
    // Page comments (toolkit 0.10.0, ADR-0094): a giscus thread after each published page,
    // stored in this repository's Discussions, the org hub every Open Kitty site shares.
    // Each site keeps the default `specific` mapping and prefixes its terms with its own
    // repository name; giscus loads only when the reader presses "Load comments".
    feedback: {
      comments: {
        provider: 'giscus',
        giscus: {
          repo: 'open-kitty/open-kitty.github.io',
          repoId: 'R_kgDOWYIjyQ',
          category: 'Page comments',
          categoryId: 'DIC_kwDOWYIjyc4DOf2R',
          termPrefix: 'open-kitty.github.io:',
        },
      },
    },
  }),
});
