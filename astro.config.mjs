// @ts-check
import { defineConfig } from 'astro/config';
import { defineDocKittyIntegrations } from '@open-kitty/doc-toolkit/config';
import { openKittyTheme } from '@open-kitty/design/doc-kitty';
import { DOCS_DIR, sidebar } from './src/navigation.mjs';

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
    // The Open Kitty look (@open-kitty/design): the shield as logo and favicon, and its typefaces.
    theme: openKittyTheme,
    markua: true,
    print: true,
    githubAlerts: true,
    indexBasename: ['README'],
  }),
});
