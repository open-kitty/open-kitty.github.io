# Tasks: Operation Open Door: the site

**Mission**: open-door-site-01MAY5KB | **Spec**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md)
**Planning base / merge target**: `issue-21-open-door`

## Subtask Index

| ID | Description | WP | Parallel |
|----|-------------|----|----------|
| T001 | Consumer theme layer `src/theme.mjs` extending `openKittyTheme`, wired in `astro.config.mjs` | WP01 | |
| T002 | Assembly derives `.build/social-preview.png` (1200x630, uncropped) from the .github preview; test | WP01 | |
| T003 | Manifest page frontmatter (`tableOfContents: false` on the root); booleans in `frontmatter()`; test | WP02 | |
| T004 | `dk:metadata-band` slot with a generic root-page predicate and a quiet variant | WP02 | |
| T005 | Root layout CSS: card beside lead, uncropped; stacks below 64rem | WP02 | |
| T006 | Invitations as prominent actions; tolerant of their absence | WP02 | |
| T007 | Site-owned descriptions for governance and history (Operator-approved wording) | WP03 | |
| T008 | Category link under 'Discussing this page' from `discussion-routes.mjs`; test | WP03 | |
| T009 | Jump list and principal heading ('Capabilities', from the README table) | WP04 | |
| T010 | Equal-height cards, bottom-aligned links, natural-ratio images, responsive columns | WP04 | |
| T011 | `scripts/check-a11y.mjs` (axe, both themes, every page) and the CI step | WP05 | |
| T012 | Playwright verification across themes and viewports; giscus request assertion | WP05 | |
| T013 | Bump both packages; masters and credit in `art/chapters/` | WP06 | |
| T014 | `title_backdrop` selections and `assets.titleBackdrop` | WP06 | |
| T015 | Stacked-table opt-in on descriptive tables; Design footer styling | WP06 | |

## Work packages

### WP01 - Theme layer and share image

**Prompt**: [tasks/WP01-theme-and-share-image.md](./tasks/WP01-theme-and-share-image.md)
**Independent test**: `og:image` on `/`, a routed page and `/ecosystem/` is the 1200x630 site preview with its title and shield intact.

T001 Consumer theme layer `src/theme.mjs` extending `openKittyTheme`, wired in `astro.config.mjs` (WP01)
T002 Assembly derives `.build/social-preview.png` (1200x630, uncropped) from the .github preview; test (WP01)

### WP02 - Guildhall homepage

**Prompt**: [tasks/WP02-guildhall-homepage.md](./tasks/WP02-guildhall-homepage.md)
**Independent test**: At 1440/1024 the card and the lead sit side by side; at 390 they stack; no TOC; quiet band; one H1.

T003 Manifest page frontmatter (`tableOfContents: false` on the root); booleans in `frontmatter()`; test (WP02)
T004 `dk:metadata-band` slot with a generic root-page predicate and a quiet variant (WP02)
T005 Root layout CSS: card beside lead, uncropped; stacks below 64rem (WP02)
T006 Invitations as prominent actions; tolerant of their absence (WP02)

Depends on WP01.

### WP03 - Reading descriptions and community link

**Prompt**: [tasks/WP03-descriptions-and-community.md](./tasks/WP03-descriptions-and-community.md)
**Independent test**: Routed pages show the Governance link; descriptions no longer repeat the first paragraph.

T007 Site-owned descriptions for governance and history (Operator-approved wording) (WP03)
T008 Category link under 'Discussing this page' from `discussion-routes.mjs`; test (WP03)

### WP04 - Catalogue

**Prompt**: [tasks/WP04-catalogue.md](./tasks/WP04-catalogue.md)
**Independent test**: Cards in a row are equal height with aligned links; images uncropped; jump list targets exist.

T009 Jump list and principal heading ('Capabilities', from the README table) (WP04)
T010 Equal-height cards, bottom-aligned links, natural-ratio images, responsive columns (WP04)

### WP05 - axe in CI and browser verification

**Prompt**: [tasks/WP05-a11y-and-verification.md](./tasks/WP05-a11y-and-verification.md)
**Independent test**: axe clean in both themes; the verification script passes.

T011 `scripts/check-a11y.mjs` (axe, both themes, every page) and the CI step (WP05)
T012 Playwright verification across themes and viewports; giscus request assertion (WP05)

Depends on WP01, WP02, WP03, WP04.

### WP06 - Adopt Doc Kitty 0.11.0 and Design 0.2.0 (PR B)

**Prompt**: [tasks/WP06-adopt-releases.md](./tasks/WP06-adopt-releases.md)
**Independent test**: Openers on the selected pages only; the backdrop is never the share image; tables stack below 40rem where opted in.

T013 Bump both packages; masters and credit in `art/chapters/` (WP06)
T014 `title_backdrop` selections and `assets.titleBackdrop` (WP06)
T015 Stacked-table opt-in on descriptive tables; Design footer styling (WP06)

Depends on WP05.
