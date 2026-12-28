# Mission Specification: Operation Open Door: the site

**Mission Branch**: `issue-21-open-door` for PR A (merged as #22), then `issue-21-open-door-b` for PR B (single branch each)  
**Created**: 2026-12-28  
**Status**: Draft  
**Input**: Issue #21; the Op Open Door grounding and approach, with Operator rulings D1–D4 and the cross-repository contract §2.10 (`.open-door/grounding-and-approach.md` on `op/open-door-grounding`); the coordinator's dispatch brief of 28 December 2026.

## Intent Summary

- **Primary actor**: a person arriving at `https://open-kitty.github.io/`, or reading one of its foundational pages, or choosing a repository from the catalogue.
- **Outcome**: the site reads as "a guildhall, a library and a workshop, not a corporate documentation portal wearing cat ears". The homepage welcomes and invites; reading pages are calm; the catalogue is even and scannable; the way into governance discussion is visible; a shared link shows Open Kitty's own preview.
- **Invariant**: the content is the real content. Pages pulled from open-kitty/.github change only through .github; this site only lays them out and selects. Doc Kitty and Open Kitty Design carry no page names and no site-specific conditionals: every per-page choice lives in this site's manifest, routing file or frontmatter.
- **Boundary**: a community resource, not a SaaS funnel: no marketing copy, no new maturity claims, no tiers. The approved V2 handover boards are evidence of intent, not a pixel specification or a content source. System-design discussion belongs to Wayfinder (Ideas category), not here.

## Delivery shape

| | Needs | Contents |
| --- | --- | --- |
| **PR A** | nothing unreleased | share image, guildhall homepage, reading-page descriptions, catalogue, community link, axe in CI |
| **PR B** | Doc Kitty 0.11.0 and Open Kitty Design 0.2.0, released by the Operator | adopt both; chapter openers through `title_backdrop`; stacked descriptive tables; footer group styling |

PR B is specified here so that PR A does not pre-empt it; its requirements (FR-101 to FR-105) are verified only after the releases exist.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Be welcomed at the door (Priority: P1)

A newcomer opens the root. Beside the organisation card, shown whole (heraldry and motto uncropped), they read the lead: the tagline, the four lines, the motto and what Open Kitty is. The two invitations from the README (explore the ecosystem, join the discussions) stand out as the next step. The page is not cluttered by a table of contents or a document-status strip.

**Why this priority**: the homepage is the guildhall door; the issue's outcome 1.

**Independent Test**: build, open `/` at 1440, 1024 and 390 px in both themes.

**Acceptance Scenarios**:

1. **Given** a viewport of 1024 px or wider, **When** the root loads, **Then** the organisation card and the lead text sit side by side, and the card is shown at its natural ratio with nothing cropped.
2. **Given** a 390 px viewport, **When** the root loads, **Then** the card comes first at full width and the lead follows; nothing overflows horizontally.
3. **Given** the README carries the invitations line, **When** the root renders, **Then** both links are presented as prominent actions with visible keyboard focus. **Given** it does not (the .github change is not merged), **Then** the lead renders normally and nothing breaks.
4. **Given** the root, **Then** there is no "On this page" rail or mobile TOC, exactly one H1, and a quieter band: status and date remain readable but the description (which the lead already says) is not repeated; the description stays in the head and machine endpoints.
5. **Given** the root is still Doc Kitty's `PageTitle` carrier (no Starlight `hero`), **Then** the draft notice, print control and print layer behave as on every page.

### User Story 2 - Share a link that looks like us (Priority: P1)

Someone shares any page. The preview card is the approved site social preview, with its title and shield readable in the 1200×630 card.

**Independent Test**: inspect `og:image`, `og:image:width/height` and `twitter:image` in the built HTML of `/`, a routed page and `/ecosystem/`; open the referenced image.

**Acceptance Scenarios**:

1. **Given** a page without its own share art, **Then** its `og:image` and `twitter:image` point to the site social preview, at 1200×630, with a meaningful alt.
2. **Given** that image, **Then** the "OPEN KITTY" title and the shield are wholly inside the card (no cover crop cuts them).

### User Story 3 - Read a foundational page calmly (Priority: P2)

A reader opens governance (or another pulled page) and the strip under the title does not repeat the first paragraph word for word.

**Acceptance Scenarios**:

1. **Given** governance and history, **Then** their descriptions are site-owned summaries in `scripts/pages.manifest.mjs` that differ from the body's opening, and their wording is approved by the Operator.

### User Story 4 - Choose a repository (Priority: P2)

A visitor scans `/ecosystem/`: a jump list names the sections; the principal repositories have their own heading; every card in a row has the same height, with its links aligned at the bottom; images show at their natural ratio with their alt text; columns follow the viewport.

**Acceptance Scenarios**:

1. **Given** the page, **Then** a jump list links to each section present (principal, Incubating, No longer maintained, Preserved research) and every target exists; `#incubating-and-unmaintained` still resolves.
2. **Given** a row of cards, **Then** the cards are equal height and the first link of each card starts at the same vertical position.
3. **Given** any card, **Then** the image keeps its intrinsic aspect ratio (no `object-fit: cover`), its alt text, width and height; status is text; no new tier, badge or maturity wording appears.
4. **Given** 1440, 1024 and 390 px, **Then** the grid shows as many columns as fit (one at 390 px) with no horizontal overflow.

### User Story 5 - Find where governance is discussed (Priority: P2)

On a page routed to the Governance category, the reader sees, right under "Discussing this page", a direct link to the Governance discussions, and the reminder that a discussion does not change the page.

**Acceptance Scenarios**:

1. **Given** a routed page (governance, values, code of conduct, foundations, ways of working), **Then** "Discussing this page" is followed by a link to the Governance category whose URL and name come only from `scripts/discussion-routes.mjs`.
2. **Given** any page, **Then** the header and sidebar community links, the Page comments default, click-to-load giscus and the full third-party disclosure are unchanged, and no request goes to giscus.app before the reader presses "Load comments".
3. **Then** no wording implies that a discussion changes governance, and no System Design category is added.

### User Story 6 - Accessibility is checked on every build (Priority: P2)

CI runs axe on the built pages in light and dark and fails on violations (site #2).

**Acceptance Scenarios**:

1. **Given** a pull request, **When** CI runs, **Then** every published page and `/ecosystem/` is checked by axe (WCAG 2.x A/AA rules) in both themes, and a violation fails the job with the rule, page and node named.

### User Story 7 - Chapters open with art (PR B, Priority: P3)

Governance and ways of working open with their own chapter art behind the title; foundations (and values or history, where fitting) open with the default art; other pages stay plain. Descriptive tables stack on narrow screens; the footer's machine-readable groups are styled by Design.

**Acceptance Scenarios**:

1. **Given** Doc Kitty 0.11.0 and Design 0.2.0, **When** PR B lands, **Then** the selection lives in this site (manifest/frontmatter, `assets.titleBackdrop`), the masters live in this repository with their credit (D2) and only derivatives are served, and the backdrop never becomes the share image.

### Edge Cases

- The .github invitations line is absent (PR #18 not merged): the homepage still lays out; no empty action row.
- The README's first image changes or disappears: the root layout falls back to the normal flow.
- A catalogue status section is empty: neither the section nor its jump-list entry appears.
- A routed page is added to `pageRoutes`: it gets the same link with no other change.
- `DK_BASE` is set (a sub-path preview): the root predicate still identifies the root.

## Requirements *(mandatory)*

### Functional Requirements (PR A)

| ID | Requirement | Status |
| --- | --- | --- |
| FR-001 | The site's theme is a consumer layer `{ extends: openKittyTheme, … }` that sets `assets.socialImage` to a 1200×630 derivative of the approved site social preview from open-kitty/.github, produced at assembly, so that the card is not cropped. | Proposed |
| FR-002 | The homepage keeps Doc Kitty's `PageTitle` carrier and does not use Starlight `hero` or `template: splash`. | Proposed |
| FR-003 | On the root page only, site CSS lays the organisation card beside the lead (everything before the first H2), uncropped, at ≥ 64rem, and stacks them below. | Proposed |
| FR-004 | The README's invitation links are presented as prominent actions on the root. | Proposed |
| FR-005 | The root has `tableOfContents: false`, written by the assembly from `scripts/pages.manifest.mjs`. | Proposed |
| FR-006 | A site `dk:metadata-band` slot renders Doc Kitty's band everywhere, and a quieter band on the root page, decided by a generic root-page predicate (the page's path equals the site base), never by a page name. | Proposed |
| FR-007 | Governance and history get site-owned descriptions in `scripts/pages.manifest.mjs` that do not repeat the opening paragraph; the Operator approves the wording. | Proposed |
| FR-008 | The catalogue has a jump list, a principal-section heading taken from the source wording, equal-height cards with bottom-aligned links, natural-ratio images and responsive columns; status stays text; no new tiers or claims. | Proposed |
| FR-009 | Routed pages' "Discussing this page" note carries a direct link to the routed category, generated from `scripts/discussion-routes.mjs` only. | Proposed |
| FR-010 | CI runs axe on the built site in light and dark. | Proposed |

### Functional Requirements (PR B)

| ID | Requirement | Status |
| --- | --- | --- |
| FR-101 | Adopt `@open-kitty/doc-toolkit` 0.11.0 and `@open-kitty/design` 0.2.0. | Proposed (releases out: doc-toolkit 0.11.0, design 0.2.0) |
| FR-102 | Chapter masters in `art/chapters/` with credit (Stijn Dejongh, generated with OpenAI image tools; all rights reserved); only derivatives served. | Proposed (releases out: doc-toolkit 0.11.0, design 0.2.0) |
| FR-103 | `title_backdrop` page art on governance and ways of working; `assets.titleBackdrop` default on foundations and, where fitting, values or history; plain elsewhere. Selection in the manifest/frontmatter. | Proposed (releases out: doc-toolkit 0.11.0, design 0.2.0) |
| FR-104 | The stacked-table opt-in on descriptive tables only (D4). | Proposed (releases out: doc-toolkit 0.11.0, design 0.2.0) |
| FR-105 | Footer group styling comes from Design; the site adds none. | Proposed (releases out: doc-toolkit 0.11.0, design 0.2.0) |

### Non-Functional Requirements

| ID | Requirement | Status |
| --- | --- | --- |
| NFR-001 | WCAG 2.2 AA: axe clean in both themes; visible keyboard focus on every new interactive element; touch targets ≥ 24 px. | Proposed |
| NFR-002 | No horizontal overflow at 390 px on any changed page. | Proposed |
| NFR-003 | No request to giscus.app before consent (asserted on network requests in Playwright). | Proposed |
| NFR-004 | The CI build stays under its 10-minute timeout. | Proposed |

### Constraints

| ID | Constraint | Status |
| --- | --- | --- |
| C-001 | No page-name registry in shared code; no repository-specific conditionals in Doc Kitty or Design. | Fixed |
| C-002 | Pulled content changes only through open-kitty/.github. | Fixed |
| C-003 | Never push to main, tag or release; the Operator merges. | Fixed |
| C-004 | No screenshot or line-count ratchets; verification is outcome-based. | Fixed |

## Success Criteria *(mandatory)*

- **SC-001**: `npm test`, assemble, validate, build, `check:reserved-paths` and `check:built-links` pass.
- **SC-002**: Built output has exactly one H1 per page; heading anchors present; og/twitter image tags on every page; `rel=alternate` tags where Doc Kitty emits them; the footer's site and page scopes are present on `/` and a routed page, and the site scope on `/ecosystem/`.
- **SC-003**: Playwright, light and dark at 1440/1024/390: the scenarios above hold, keyboard focus is visible, the mobile menu and mobile TOC work, comments disclosure shows and giscus.app is not requested before the click, catalogue images and links resolve.
- **SC-004**: axe reports no violations in CI.

## Key Entities

- **Pulled page** (`scripts/pages.manifest.mjs`): source, target, title, description, kind, and now optional page-level frontmatter such as `tableOfContents`.
- **Discussion category** (`scripts/discussion-routes.mjs`): name, id, URL and note; the one source of the routed link.
- **Site theme layer** (`src/theme.mjs`): extends `openKittyTheme`; adds the share image, site CSS and the band slot.

## Assumptions

- Doc Kitty 0.10.0 cover-crops a share image to 1200×630; a pre-sized derivative avoids the crop.
- open-kitty/.github PR #18 (the invitations) lands separately; PR A's layout tolerates either state.
- The handover boards are not consulted pixel by pixel; the coordinator holds them if one is needed.
