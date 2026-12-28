# Implementation Plan: Operation Open Door: the site

**Branch**: `issue-21-open-door` | **Date**: 2026-12-28 | **Spec**: [spec.md](spec.md)  
**Input**: spec.md; `.open-door/grounding-and-approach.md` (op/open-door-grounding) §1.2–1.6, §2.5, §2.9, §2.10.

## Summary

PR A is site-only: one consumer theme layer (`src/theme.mjs`) that extends `openKittyTheme` with the share image, a site stylesheet and a `dk:metadata-band` slot; small assembly changes (a share-image derivative, page-level frontmatter from the manifest, a category link in the routing note); catalogue markup and CSS; an axe step in CI. PR B adopts the two releases and selects chapter art. No Doc Kitty or Design code changes here.

## Technical Context

- Astro 7.4.13, Starlight 0.42.6, `@open-kitty/doc-toolkit` 0.10.0, `@open-kitty/design` 0.1.1, sharp 0.34.5, Node 22.
- Tests: `node --test scripts/tests/*.test.mjs` (assembly, catalogue, routes, reserved paths).
- Browser checks: Playwright with the preinstalled Chromium; axe through `axe-core` (devDependency) injected into built pages.
- Charter: this repository has no `.kittify/charter/charter.yaml`; `spec-kitty charter context` returns nothing. Governance is taken from `.claude/CLAUDE.md`, the README and the grounding document. Disclosed in the hand-off.

## Design

### 1. Theme layer and share image (FR-001)

- `src/theme.mjs` exports `siteTheme = { extends: openKittyTheme, customCss: ['./src/styles/site.css'], assets: { socialImage }, slots: { 'dk:metadata-band': './src/components/SiteMetadataBand.astro' } }`; `astro.config.mjs` passes it as `theme`.
- Doc Kitty's `HeadShare` calls `getImage({ width: 1200, height: 630 })`, a cover crop. The 1280×640 preview has the shield ~10 px from its right edge, so a crop of ~30 px a side cuts it. `scripts/assemble.mjs` therefore writes `.build/social-preview.png`: the preview fitted inside 1200×630 (1200×600) and extended 15 px top and bottom by repeating the edge rows. Pre-sized, the toolkit's crop is a no-op. The source stays in open-kitty/.github (C-002); the derivative is gitignored like the rest of `.build/`.
- Verification: decode the built `og:image` and compare its left/right columns with the preview's (no loss), and look at it.

### 2. Homepage (FR-002–FR-006)

- **Root predicate**: `SiteMetadataBand.astro` computes `isRoot = Astro.url.pathname` equals `import.meta.env.BASE_URL` (normalised with a trailing slash). Generic: it names no page, and follows `DK_BASE`.
- **Band**: on non-root pages it renders Doc Kitty's own `MetadataBand` with the same props and the same `isPublished` test as the carrier, so other pages are unchanged. On the root it renders the band with a `dk-band--quiet` modifier and a `data-ok-root` marker: status and date as muted text, no pill background, no rule, no description (the lead says it; the description remains in `<meta name="description">`, `og:description` and the machine endpoints).
- **Layout**: `src/styles/site.css` scopes everything to `.main-pane:has([data-ok-root])` (the marker above). At ≥ 64rem the markdown content becomes a two-column grid: the first child (the paragraph holding the card image) in column 1, every element before the first `h2` in column 2, the first `h2` and everything after it across both. The card is `width: 100%; height: auto`, never cropped. Below 64rem the normal flow stays (card first). If the content does not start with an image paragraph, the grid is not applied (`:has(> p:first-child > img)` guard).
- **Invitations**: in the lead area, a paragraph made only of strong links (`p:has(> strong > a)`) is styled as two action links (button-like, ≥ 44 px, focus ring from the theme). Without the paragraph, nothing renders.
- **TOC**: `PulledPage` gains an optional `frontmatter` object; the README entry sets `{ tableOfContents: false }`. `frontmatter()` in `scripts/rewrite.mjs` learns to write booleans as booleans.
- No Starlight `hero`; the carrier is untouched.

### 3. Reading-page descriptions (FR-007)

Governance and history get new descriptions in the manifest (they repeat the opening paragraph today). Drafts summarise the pages' own headings; the Operator approves the wording via AskUserQuestion before PR A is ready.

### 4. Catalogue (FR-008)

- `ecosystem.astro`: a `nav` "On this page" jump list (only sections present); an `h2` for the principal grid, `id="capabilities"`, "Capabilities", from the README's ecosystem table, whose column heading is "Capability" and whose rows are exactly the principal repositories. The principal grid's cards move to `h3` under it (same as the status sections).
- `ecosystem.css`: cards are flex columns, links `margin-top: auto`; the image drops `aspect-ratio`/`object-fit` and relies on its width/height attributes; the grid keeps `auto-fill` columns.
- Expansion: Doc Kitty's lightbox wires every non-decorative `img` of 160 px or wider inside `.sl-markdown-content` that is not inside a link (`lightbox.client.ts:69`). The card image stays outside the links and keeps its alt, so it stays expandable; verified in the browser.

### 5. Community link (FR-009)

`categories.governance` gains `linkText`; the note's builder emits, directly under `## Discussing this page`, a paragraph with the category link (`[Governance discussions →](url)`), with the existing explanation and the "does not change this page" sentence kept. A test asserts that the link's URL equals `categories.<c>.url` for every routed page.

### 6. Accessibility in CI (FR-010)

`scripts/check-a11y.mjs`: serve `dist/` with a tiny static server, open every HTML page from the sitemap in Chromium, in light and dark (`localStorage['starlight-theme']`), inject `axe-core`, run WCAG 2.0/2.1/2.2 A and AA tags, fail with page/rule/node. CI installs Playwright's Chromium (`npx playwright install --with-deps chromium`) on the runner. `npm run check:a11y`.

### 7. PR B (after the releases)

Bump both packages; add `art/chapters/` masters with `CREDITS.md`; derivatives through Astro's image pipeline via `title_backdrop` `src` (page-relative, so the assembly copies derivatives beside the page) and `assets.titleBackdrop`; the selection in `pages.manifest.mjs` (pulled pages) and frontmatter (content/); the table opt-in per §2.10 on descriptive tables; drop any site footer CSS in favour of Design.

## Work packages

| WP | Scope | FRs |
| --- | --- | --- |
| WP01 | Theme layer and share image | FR-001 |
| WP02 | Guildhall homepage | FR-002–FR-006 |
| WP03 | Descriptions and community link | FR-007, FR-009 |
| WP04 | Catalogue | FR-008 |
| WP05 | axe in CI and browser verification | FR-010, NFR-001–NFR-004 |
| WP06 | PR B adoption | FR-101–FR-105 |

## Risks

- `:has()` support: all evergreen browsers; without it the root falls back to the normal flow (progressive).
- Axe in CI adds a browser install (~1 min); within NFR-004.
- The invitations depend on open-kitty/.github PR #18; PR A is verified against both states.
