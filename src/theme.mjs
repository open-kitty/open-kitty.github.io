// @ts-check
/*
 * The site's theme: a consumer layer over the Open Kitty theme (@open-kitty/design),
 * through Doc Kitty's theme contract (`extends`). It adds only what is this site's:
 *
 *   - the share image: the approved site social preview from open-kitty/.github,
 *     sized for the card by scripts/assemble.mjs (scripts/share-image.mjs);
 *   - the site stylesheet: the homepage layout (src/styles/site.css);
 *   - the metadata band: Doc Kitty's own band, quieter on the site root
 *     (src/components/SiteMetadataBand.astro);
 *   - the default chapter art behind a page title (`title_backdrop: true`).
 *
 * Paths are absolute, so they resolve wherever the build is started from.
 */
import { fileURLToPath } from 'node:url';
import { openKittyTheme } from '@open-kitty/design/doc-kitty';

const here = (relative) => fileURLToPath(new URL(relative, import.meta.url));

/** @type {import('@open-kitty/doc-toolkit/config').DocKittyOptions['theme']} */
export const siteTheme = {
  name: 'open-kitty-site',
  extends: openKittyTheme,
  customCss: [here('./styles/site.css')],
  assets: {
    // Written by scripts/assemble.mjs; run `pnpm run assemble` before a build.
    socialImage: here('../.build/social-preview.png'),
    // The default chapter art, for a page that sets `title_backdrop: true`
    // (ADR-0097): the master in art/chapters/; only Astro's derivatives are served.
    titleBackdrop: here('../art/chapters/default-header.png'),
  },
  slots: {
    'dk:metadata-band': here('./components/SiteMetadataBand.astro'),
  },
};
