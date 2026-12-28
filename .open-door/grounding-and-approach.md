# Operation Open Door: grounding (Phase 1) and approach (Phase 2)

Op `01MAY40MDYK7PR754ETQGCC189` (site repository, branch `op/open-door-grounding`), 28 December 2026.

Revisions inspected:

| Repository | Revision |
| --- | --- |
| open-kitty/doc-kitty | `349610b` = `v0.10.0` |
| open-kitty/open-kitty-design | `7255cce` = `v0.1.1` |
| open-kitty/open-kitty.github.io | `73588a0` (main), which installs doc-toolkit 0.10.0, design 0.1.1 and Starlight 0.42.6 |
| open-kitty/.github | `main` at clone time (content source) |

Rendered consumer: a local `npm run assemble && npm run build` of the site, inspected in `dist/` and in Chromium at 1440 and 390 px, in light and dark.

The handover (`Operation_Open_Door_V2_Handover.zip`) is treated as evidence of intent, not as a specification.

## Part 1: Observations

### 1.1 What the handover artwork actually is

- `guildhall-banner.png` (1600×400) is byte-identical to the site's `.github/assets/readme-banner.png` (sha256 `d16fe2de…`). Its WebP copy is already in open-kitty/.github under `assets/repositories/open-kitty.github.io/`, and the homepage shows it under "Join in".
- `organisation-card.webp` is byte-identical to `.github/assets/card/open-kitty-organisation-card-v3.webp`, which is the first image on the homepage.
- **The only new art is the three text-free chapter masters**: governance, ways-of-working and default. Each is 2172×724, about 3:1, and 2.2–2.5 MB as PNG.
- Art licensing:
  - Purple Paws illustration is "all rights reserved" (open-kitty-design `LICENSING.md`; `REUSE.toml:36-42`).
  - It cannot ship inside the published `@open-kitty/design` package (the publish allowlist is in `.github/workflows/publish.yml:52-60`).
  - **The masters therefore belong to the site, or to open-kitty/.github beside the rest of the art, not to a package.**

### 1.2 Doc Kitty 0.10.0: title block, hero and share image

- `PageTitle.astro` (carrier) renders three siblings inside the first `.sl-container`:
  1. the `dk:page-hero` host;
  2. Starlight's `<h1 id="_top">`;
  3. the `dk:metadata-band` host (status pill, `Updated YYYY-MM-DD` in UTC, description).

  After those come DraftNotice, the OpenAPI nav, the PrintControl and the PrintLayer. A theme may replace the hero and band slot bodies (`slotComponents`). Slot components receive **no props**, but they can read `Astro.locals.starlightRoute`.
- `hero_image {src, alt}`:
  - Schema: `src/lib/schema.ts:281`, where `alt` is a required string. It is also checked by `validate-frontmatter.mjs:248`.
  - It renders as a bordered `<figure class="dk-hero">` **above** the H1, at most 50rem wide (`slots/PageHero.astro`).
  - **No title background (text over an image) exists anywhere in the source**, neither page-specific nor generic. I grepped for background-image, banner, cover and header_image.
- **Defect, confirmed by build:**
  - `PageHero.astro:27` and `HeadShare.astro:52` glob the literal `'/docs/**/*.{png,…}'`.
  - This site's `docsDir` is `.build/docs` (`src/navigation.mjs:9`).
  - I added `hero_image: {src: ./assets/governance-header.png}` to `.build/docs/governance.md`. The build rendered an empty `dk:page-hero` host, with no warning, and `og:image` stayed at `social-default`.
  - Any consumer whose docs are not under `/docs/` loses both hero and per-page share art without a sound.
- The share image (`HeadShare.astro:63-85`) is chosen in this order: `social_thumb`, then `hero_image`, then the theme's `assets.socialImage`, then the toolkit's `social-default.png`. It is emitted at 1200×630.
  - The comment at `:41` states the order backwards.
  - **`hero_image` therefore doubles as share art.** A 3:1 text-free chapter image used as `hero_image` would become the page's 1200×630 share card.
- **Site share image today:** `openKittyTheme` sets no `socialImage`, so every page shares the generic Doc Kitty default. The approved site social preview, `.github/assets/repositories/open-kitty.github.io/open-kitty.github.io-social-preview.png` (1280×640), is not used.
- The theme contract (`src/lib/theme.ts:79-92`) has these fields: `tokens`, `customCss`, `assets {logo, favicon, socialImage, fonts}`, `slots` and `layouts` (per `kind`).
  - Layers merge default, then brand, then consumer. A consumer layers with `{extends: openKittyTheme, …}`.
  - Only five slots are rendered: head, site-header, site-footer, page-hero and metadata-band. Eleven other accepted slot names have no host.
- Starlight's `hero` frontmatter is passed through. When set, Starlight renders `<Hero/>` **instead of** `<PageTitle/>` (`starlight/dist/components/Page.astro:98-109`), so the Doc Kitty hero, metadata band, draft notice, print control and print layer are dropped on that page. `template: splash` also removes the sidebar and TOC.

### 1.3 Layout, reading, navigation

- `kind` → layout:
  - `Hub` → Hub.astro, in-frame, listing child cards.
  - `Specification` → Specification.astro.
  - Anything else → a bare slot.
  - The homepage is a Hub. There is no landing special case.
- The frame is full width by default (ADR-0095). The content column is Doc Kitty's `--dk-width-content: 60rem` (`theme.css:84`, ADR-0053: one column for all content), with the band at 50rem.
  - open-kitty-design's own site narrows the column to 40rem. Its `follow-up.md:31-34` says to check with readers before moving this into the overlay, and warns about the band clamp.
  - This site sets no override.
- A TOC that holds only "Overview" is dropped. The TOC rail toggle appears at ≥72rem; below that width, Starlight's mobile "On this page" is used.
- Tables: Starlight only (`display:block; overflow:auto`). There is no labelled scroll region, no stacked mode, and ADR-0053 rejected a wide-table token.
  - Real tables on the site: `README` (8 rows), `community` (9), `governance` (7) and `ways-of-working` (8).
- Blockquotes have no in-frame style. Code uses Expressive Code. Diagrams are opt-in (`diagrams: true`, off on this site).

### 1.4 Footer and machine discovery

- `Footer.astro` renders, in order:
  1. Comments.
  2. Starlight's footer (edit, last updated, prev/next).
  3. `nav.dk-machine-links[aria-label="Machine-readable"]`: plain links, with no visible heading.
  4. `nav.dk-page-formats[aria-label="This page as data"]`: `dk-pill` links with `rel=alternate` and `type`.
  5. The `dk:site-footer` host, which is empty on this site.
- Site links are shown only when their route is detected (`page-formats.ts:40-55`). On this site they are:
  - `/llms.txt`
  - `/api/index.json`
  - `/api/content-graph.json`
  - `/rss.xml`
  - `/sitemap-index.xml`
  - `/okf/index.md`
- The page links (`/api/pages/<id>.json`, `/okf/<bundlePath>`, `/api/pages/<id>.atom.xml`) are hidden on drafts and on pages that are not discoverable. Matching `<link rel=alternate>` tags are in the head.
- On the homepage, the page's OKF link and the site's "OKF bundle" link both resolve to `/okf/index.md`. *Corrected (F6):*
  - That file is the generated bundle listing. The homepage's own body is exported as `/okf/README.md` (`overviewPathOf`, `okf-export/core.mjs:95`).
  - The mapping is intended and tested (`page-formats.test.ts:46`), but on the root page the page-level OKF link does not deliver that page's content.
  - This needs a Doc Kitty issue, or a recorded rationale.
- The site-resources label is already configurable: `footer.machineEntryPoints.label` (`chrome-options.ts:34,55`). The page-formats label is not.
- `/ecosystem/` is a custom route, so it has no page-data links and no `rel=alternate` page tags.

### 1.5 Comments and community

- `feedback.comments` uses giscus with `load: 'click'`.
  - The fixed privacy disclosure renders before anything loads (`PageComments.astro:57-67`). A site label can go before it but cannot replace it.
  - The button is hidden until JavaScript runs.
  - Doc Kitty's Playwright specs `page-comments.spec.ts` and `page-comments-disabled.spec.ts` assert that no giscus request is made before the reader acts. I did not re-run them here: `giscus.app` is blocked in this container.
- Site routing (`scripts/discussion-routes.mjs`, PR #19):
  - The **Governance** category covers governance, values, code-of-conduct, foundations and ways-of-working, with a "Discussing this page" note saying a discussion doesn't change the page. The code of conduct also gets a Report content alert.
  - Every other page goes to **Page comments**.
  - `community.md` lists all categories, and its own thread is #18.
  - The header `social` link points to the organisation's Discussions.
  - The Ideas category already holds Wayfinder system-design threads (`community.md`).
- System design: Wayfinder's own site routes design pages to Ideas (Wayfinder `docs/operations/design-discussions.md`). This site has no system-design pages.

### 1.6 Catalogue

- `scripts/catalogue.mjs`:
  - Validates entries: required fields, statuses `incubating | preserved-research`, URL checks, images inside the repository.
  - Writes WebP at 640 px wide, quality 78, and fails above 100 KiB.
- `src/pages/ecosystem.astro`:
  - Has a principal grid, Incubating, a hand-written **No longer maintained** section (orchestrator, mcp, pack-doctor; text links) and Preserved research.
  - `#incubating-and-unmaintained` stays as a legacy anchor.
- Cards (`RepositoryCards.astro`):
  - `<article>` with the image, `image_alt`, width and height, and lazy loading.
  - A status label, and two sibling links, Documentation and GitHub, each with screen-reader names.
- CSS: `auto-fill minmax(min(100%,18rem),1fr)`, image `aspect-ratio 2/1; object-fit: cover`.
  - Derivatives are exactly 640×320, so `cover` crops nothing (F10).
  - The columns already adapt to usable width.
  - The principal grid has no heading or anchor of its own.

### 1.7 Open Kitty Design 0.1.1

- Tokens:
  - Brand: purple `#74127F`, purple-deep `#4B0C61`, gold `#F6C12B`, gold-deep, cream `#FCF8ED`, ink.
  - Semantic light/dark sets: light bg `#FBF8F1`, dark bg `#1B1218`.
  - Purple acts in light mode, gold in dark (`docs/guides/colour.md`).
  - There is no type-size scale (it inherits Doc Kitty's). "Aubergine", "parchment" and "brass" are prose for illustration only.
- Fonts: DINish and JetBrains Mono, self-hosted, OFL.
- `doc-kitty/brand.css`: heading face, header gold rule, link underline, inline code, focus outline.
- No component, slot or `socialImage`. No chapter or header art.
- Its guide still states Doc Kitty `>=0.9.0 <0.10.0` (`use-with-doc-kitty.md:28`), while the site already runs it on 0.10.0. Its comments about `#534 not yet released` are stale.
- Validation:
  - `check-contrast.mjs`: 37 WCAG pairs per mode.
  - `assert-sites.mjs`: branded versus neutral build.
  - There are no unit tests.

### 1.8 Existing and related work

- **Merged:**
  - Purple Paws II (#10 design; site #12; .github).
  - Open Square (site #14 Community page, #15 CoC).
  - Doc Kitty 0.10.0 and giscus (site #17; Doc Kitty #545, ADR-0094).
  - Full width (Doc Kitty #547, ADR-0095).
  - Open Forum Governance routing (site #19; Wayfinder System Design section).
- **No open PRs** in doc-kitty, open-kitty-design or the site.
- **Related open issues:**
  - site #2: axe/WCAG in CI. Pair it with this work.
  - site #5: catalogue step unconditional.
  - doc-kitty #264 and #343: card-grid hubs. Don't pre-empt them; the site catalogue stays site-owned.
  - doc-kitty #325: feedback config contract.
  - doc-kitty #523: consumer 404.
  - doc-kitty #539: Open Kitty overlay for the toolkit's own docs.
  - design #7: site footer via `dk:site-footer`.
  - design #6: Expressive Code theme.
- **No issue anywhere** covers hero or title backgrounds, chapter openers, the guildhall homepage or footer grouping.

### 1.8a Duplicated description

On governance, the band's description repeats the body's first paragraph word for word. The d2 notes advise against that. The pulled pages' descriptions come from `pages.manifest.mjs`.

### 1.9 Counterevidence and limits

- *Corrected after review (F1):*
  - The `/docs/**` glob only works where `docsDir` is literally `docs`, which is Doc Kitty's `example/`.
  - Doc Kitty's own `site/` and open-kitty-design's `site/` both use `docsDir: '../docs'`, and so does Wayfinder. All of them are affected. The reviewer reproduced this.
  - A third copy of the glob is in `src/layouts/Persona.astro:82-85`.
  - No test covers a non-default `docsDir`.
- *Workaround (review F2):* a site whose loader base is a gitignored `docs/` resolves hero and share art today. The fix is still right, because `docsDir` is a public option.
- I did not run Doc Kitty's own suites; its `node_modules` is not installed yet.
- The handover boards are not browser renders, per their own READMEs.
  - The board's homepage copy ("Make working life better.", the three cards' text) is mockup wording, not source content. The real source text is open-kitty/.github `README.md`.
  - The prototype's "Agent API / Content graph" pills match real endpoints. Its "Page discussion" disclosure has no counterpart in the generator.

## Part 2: Approach, revised after independent review

The first draft was reviewed adversarially; the reviewer worked with builds in a scratch copy. The verdict was "revise before the undertaking", with blocking findings F1, F3 and F4. This version resolves all of them.

The following still stand: the split of responsibilities, the licensing conclusion, and the backdrop design (separate from `hero_image`, opt-in, `true` selects the default, kept out of `og:image`). Review findings are cited as F*n*.

### 2.1 Principles

- **Doc Kitty** owns semantics and neutral rendering.
- **Design** owns the shared visual treatment.
- **The site** owns content, selections and art.

Seams are used in this order: site config, then theme layering (`extends`, `slots`), then the content-schema `extend`, then CSS on classes Doc Kitty already emits. A Doc Kitty change is made only for a general capability that other consumers would use. Wayfinder, the Doc Kitty site and the Design site all qualify here.

### 2.2 Chapter openers: three routes assessed

**Route 0: no generator change** (prototyped by the reviewer, F3). It needs three pieces:
- The site's `content.config.ts` extends the schema with `title_backdrop: true | {src: image()}`.
- The theme layer sets `slots['dk:page-hero']` to a site `ChapterOpener.astro`, which reads `Astro.locals.starlightRoute.entry.data`.
- About ten lines of `:has()` grid CSS put the art behind the live H1 and band.

What it delivers:
- One H1, and the band text stays in the searchable region.
- `og:image` is unchanged.
- srcset/WebP derivatives, even under `.build/docs`. `validate` passes.

Its costs:
- It replaces the default `PageHero`, so `hero_image` stops rendering unless re-implemented.
- The semantics are site-local, so Wayfinder and the Design site would each copy it.
- The Design package cannot ship the component (its publish allowlist).

**Route 1: a Doc Kitty capability, `title_backdrop`.** Same frontmatter shape, plus:
- a theme or site default, `assets.titleBackdrop`;
- the carrier wraps the existing title siblings in `<header class="dk-title dk-title--backdrop">`;
- a decorative `<img alt="">` unless `alt` is given;
- a neutral scrim and solid fallback;
- a compact crop above the text on narrow screens;
- not in the share-image chain, with `hero_image` untouched;
- an ADR.

Open Kitty Design styles it.

**Route 2: reuse `hero_image` with a presentation flag.** Rejected:
- It would turn chapter art into a 3:1 share card through the fallback chain.
- It would force alt text on a decorative image.
- It would change behaviour for existing `hero_image` users.

**Recommendation: Route 1, with Route 0 used as the qualification spike** rather than shipped. The capability is general (three other consumers), it keeps `hero_image` working, and neutral consumers get a sound default. The cost is a release cycle before the site's openers go live.

If the Operator prefers speed, Route 0 ships in site PR A and is promoted to Route 1 later. That adds a later migration of one component and the CSS. **Operator decision D1.**

### 2.3 Doc Kitty (one minor release; three or four reviewable slices)

1. **Image resolution that follows `docsDir`** (bug; F1, blocking).
   - Fix all three lookups: PageHero, HeadShare and the Persona avatar.
   - Vite globs must be literal, and `docsDir` may sit outside the Vite root (`../docs`). So the performer first spikes two approaches, with tests against `docs`, `../docs` and `.build/docs`:
     - (a) resolving through the content schema's `image()` helper, which is how Starlight's `hero` works for any `docsDir`;
     - (b) a manifest-generated glob.
   - Warn when a configured image resolves to nothing.
   - Fix the reversed comment at `HeadShare.astro:41`.
2. **`title_backdrop`**, if D1 chooses Route 1. Needs an ADR (the next free number after 0096) and the unthemed Playwright projects.
3. **Footer group labels** (F5).
   - Extend the existing `footer.machineEntryPoints.label` option with a page-formats counterpart, rather than adding a parallel `footer.labels`.
   - Render visible headings and reference them with `aria-labelledby`.
   - The default accessible names stay unchanged; only visible headings are added, and the changelog says so.
4. **Tables** (F7): a focusable, labelled scroll wrapper. Built only if the performer shows real overflow at 390 px on representative consumers. Otherwise it becomes an issue.
5. **Issue only**, not built: on the root page, the page-level OKF link resolves to the bundle listing rather than the page body (F6).

### 2.4 Open Kitty Design (minor; declares Doc Kitty `>=0.11 <0.12` after the release)

- **Chapter-opener treatment** for the backdrop classes:
  - DINish display face, a gold rule, the pill and a plum scrim in both themes;
  - new pairs in `check-contrast.mjs`.
- **Reading treatment** on existing classes:
  - headings rhythm, blockquote, table header and rows;
  - prose link underline, focus and touch targets.
- **Measure** (F8): set `--dk-width-content` deliberately, about 65–85 characters in DINish. Respect ADR-0053's single column and the band clamp (`follow-up.md:31-34`), and check tables and code at that width.
- **Footer pills:**
  - dark: gold on plum; light: purple on parchment;
  - distinct hover, visited and focus states.
- **Housekeeping:** the supported-range guide and the stale `#534` comments.
- **No illustration in the package.**

### 2.5 Site

1. **Art.**
   - The three PNG masters are kept at full resolution with credit. Where they live is **D2**: open-kitty/.github `assets/` (recommended), or the site repository.
   - Only derivatives are served.
2. **Share image.**
   - The theme layer's `socialImage` is set to the approved site social preview, given as an importable path.
   - Check that the 1200×630 cover-crop keeps its text (F11).
3. **Chapter openers.**
   - Page art: governance and ways-of-working.
   - Default art: foundations, and values or history where fitting.
   - Plain: the code of conduct, community and acknowledgements.
   - The selection lives in the site, not in Doc Kitty.
4. **Guildhall homepage** (F4). The Starlight `hero` option is withdrawn: it crops the organisation card's heraldry and motto, duplicates the card and drops the print layer.
   - Keep the `PageTitle` carrier.
   - Lay out the lead text beside the organisation card, uncropped, using site CSS on the root Hub.
   - Hide the TOC there (`tableOfContents: false`, set by the manifest).
   - Quieten the band on the root page through a site `dk:metadata-band` slot that applies a generic root-page predicate, not a page name. Its data stays in the head and in the machine endpoints.
   - The two invitations (explore the ecosystem, join the discussions) are **content**. Recommended: they come from open-kitty/.github `README.md` near the top. That is a content PR to .github. **D3.** Alternative: site-owned action links in the slot.
5. **Reading pages** (F9). Site-owned descriptions in `pages.manifest.mjs`, where the band text currently duplicates the first paragraph (governance, at least).
6. **Catalogue** (F10).
   - Equal-height cards with links aligned at the bottom.
   - Images at their natural ratio, with the expansion affordance and alt text kept.
   - A jump list to the existing sections. The principal grid gets a heading named from the source wording.
   - Status shown as text. No new tiers or maturity claims.
7. **Community.**
   - On routed pages, link the Governance category beside "Discussing this page". The link is generated from `discussion-routes.mjs`, the one source.
   - Everything else stays: the header and sidebar links, Page comments as the default, click-to-load and the full disclosure.
   - No System Design category; Wayfinder owns design discussion and routes it to Ideas.
8. **Accessibility in CI** (site #2): axe on built pages in both themes.

### 2.6 Assurance plan (for the undertaking)

| Area | What to check |
| --- | --- |
| Viewports | Light and dark; 1440, 1024 (tablet), 768 and 390 px; 200% zoom |
| Long titles | A synthetic long title on an opener page |
| Header art | Missing, explicit, default and plain; crop and contrast measured on the actual scrim pixels, not only the tokens |
| Document structure | One H1, `_top` and heading anchors, Pagefind indexing of the title and band |
| Metadata | Status variants, including the draft preview with `DK_PUBLISH_DRAFTS=on`, and update dates |
| Keyboard and assistive technology | Navigation, the TOC disclosure and focus order |
| Content | Tables, code and diagrams (a diagram fixture in Doc Kitty, since the site has none) |
| Catalogue | Images, alt text and links |
| Footer | The page/site link split on home, on a routed page and on `/ecosystem/` |
| Comments | Giscus disclosure before load; no request before consent. Doc Kitty's specs are the proof, because `giscus.app` is blocked here |
| Neutral build | Doc Kitty unthemed, and the Design `build:site:neutral` |
| Downstream | Build Wayfinder and the Design site against the new Doc Kitty |

No screenshot or line-count ratchets.

### 2.7 Sequencing

1. **Doc Kitty PR** (slices 1, 3 and, if D1 is Route 1, 2). The Operator releases.
2. **Design PR**, drafted against a local link, then pinned after the release. The Operator releases.
3. **Site PR A** (needs no release):
   - share image, homepage layout, catalogue, community links, descriptions, axe CI;
   - plus Route 0 openers, if D1 chooses speed.
4. **Site PR B**: adopt both releases, then the openers through `title_backdrop` and the footer styling.
5. **Optional .github PR** (D2/D3): the masters and their credit, and the homepage invitations.

The Lab lander lands each PR on the Operator's direct confirmation. Nobody pushes to main, and nobody tags.

### 2.8 Decisions for the Operator

| | Decision | Recommendation |
| --- | --- | --- |
| **D1** | Route 1 (a Doc Kitty capability) or Route 0 (site only now, promote later) | Route 1 |
| **D2** | Where the masters live, and their licence and credit | open-kitty/.github `assets/`, all rights reserved, credited to K3::Wayfarer as for Purple Paws. This needs push access to .github in this session, a scope addition |
| **D3** | Where the homepage invitations come from | The .github README, as content |
| **D4** | Stacked mobile tables | Follow-up. The scroll wrapper only if overflow is shown |

### 2.9 Operator rulings (28 December 2026)

| | Ruling |
| --- | --- |
| **D1** | **Route 1.** `title_backdrop` becomes a Doc Kitty capability, and Open Kitty Design styles it. Route 0 serves only as the qualification spike. |
| **D2** | **Site repository.** The three PNG masters live in open-kitty.github.io at full resolution, with their credit: all rights reserved, by K3::Wayfarer. Only optimised derivatives are served. No change to .github assets. |
| **D3** | **README content.** The two homepage invitations, to explore the ecosystem and to join the discussions, come from open-kitty/.github `README.md` near the top, through a small content PR. The site only lays them out. |
| **D4** | **Stacked mobile tables are in scope now.** Doc Kitty adds an opt-in, per-table stacked-row presentation for descriptive tables on narrow screens. It keeps native table semantics and header/value labels, and it is tested with assistive technology. Comparison matrices and unmarked tables stay in a labelled, focusable scroll region. |

### 2.10 Phase 3 cross-repository contract (settled before dispatch)

Every performer reads this section. The Doc Kitty performer owns the final shape. Any change to the names below is reported to the coordinating session **before** it is pushed, and the coordinator relays it to the Design and site performers.

**Title backdrop** (doc-kitty#562)

- Frontmatter: `title_backdrop: true | { src: string, alt?: string, position?: string }`. When absent, the title is plain.
  - `src` is page-relative, resolved like `hero_image` once #561 is fixed.
  - `position` is a CSS `object-position` value.
- Site or theme default: `assets.titleBackdrop` (an importable path), merged like the other assets. `true` with no default configured renders plain, with a build warning.
- Markup on a backdrop page:

  ```html
  <header class="dk-title dk-title--backdrop" data-dk-title-backdrop="page|default">
    <div class="dk-title__art"><img class="dk-title__img" alt="" …></div>
    <div class="dk-title__body">
      <!-- existing dk:page-hero host, <h1 id="_top">, dk:metadata-band host -->
    </div>
  </header>
  ```

  - On plain pages the current markup does not change. Any whitespace drift there must be justified.
- Neutral custom properties: `--dk-title-backdrop-scrim`, `--dk-title-backdrop-fg`, `--dk-title-backdrop-min-height`, `--dk-title-backdrop-radius`.
- The backdrop is excluded from the share-image chain.

**Footer** (doc-kitty#563)

- `<section class="dk-machine-data">` holds the two existing navs.
- Each nav gets a visible `.dk-machine-data__heading`, referenced by `aria-labelledby`.
- Options: the existing `footer.machineEntryPoints.label`, plus a new `footer.pageFormats.label`.
- The pill classes `dk-pill` / `dk-pill--neutral` are unchanged.

**Tables** (doc-kitty#564)

- Every Markdown table sits in `<div class="dk-table-scroll" role="region" tabindex="0" aria-label="…">`.
- An opted-in descriptive table also gets `class="dk-table--stack"`, with `data-label` on each body cell. The stacked layout applies below a breakpoint token, `--dk-table-stack-below`, which defaults to 40rem.
- The opt-in syntax is the performer's design, recorded in an ADR.
- *Clarified 28 Dec by the Doc Kitty performer:* CSS custom properties can't be used in `@media` or `@container` conditions. So Doc Kitty reads `--dk-table-stack-below` at **build time** from a theme's `tokens` object (default 40rem). It emits the stacked layout as a container query on `.dk-table-scroll`, and also emits the property for reference. Setting the value in a `customCss` file does not move the breakpoint. Design and the site treat it as Doc Kitty's default.
- *Amended 28 Dec:* the Operator ruled that the Open Kitty overlay sets `--dk-width-content: 33rem` (about 78 DINish characters). He **re-ruled it to 36rem** (about 85 characters) after seeing the overflow measurements: at desktop widths 33rem scrolled 4 of 13 code blocks and 1 of 14 tables, against 1 of each at 40rem. With that column, the 40rem default would stack opted-in tables at every viewport. So `openKittyTheme` sets `tokens: {'--dk-table-stack-below': '30rem'}`, provided the Doc Kitty performer confirms that `extends`-merged brand tokens feed the build-time value. Doc Kitty emits the whole stacked state, including the `data-label` content, under one named container query. The theme adds cosmetics only, with no breakpoint of its own.

**Releases.** The Operator cuts every tag and release.
- Doc Kitty: next minor, 0.11.0.
- Design: next minor, 0.2.0, declaring Doc Kitty `>=0.11.0 <0.12.0`.
- The site adopts both in PR B.

### 2.11 Contract amendments from the Doc Kitty performer (28 December, before its push)

**Change (title backdrop).** On a backdrop page, the `dk:page-hero` host renders immediately **after** `</header>`, not inside `.dk-title__body`. `.dk-title__body` holds `h1#_top` and the `dk:metadata-band` host only. `validate-frontmatter` gives an advisory warning when both `hero_image` and `title_backdrop` are set.

**Additions** (nothing renamed):

- **Title backdrop:** the backdrop header is a named container, `dk-title`. It switches to the compact crop-above-text layout at 30rem.
- **Tables:**
  - `.dk-table-scroll` is the container `dk-table` and the only scroller.
  - Doc Kitty emits the whole stacked state. The theme's cosmetic hook is `.dk-table--stack :is(td,th)[data-label]::before`.
  - Brand-layer `tokens` feed the build-time `--dk-table-stack-below`; this is tested. The build warns when a `customCss` sheet declares that property.
- **Footer:** the group heading `.dk-machine-data__heading` is an `h2`.

**Decisions recorded:**

- #565 (the root page's OKF link) is decided in ADR-0099: keep the section index, with a pin test. The performer is confirming with the Operator directly whether his "add 565" asked for a code change.
- #566 (socialImage alt) is deferred. It changes the public theme contract and needs an ADR.

### 2.12 Operator rulings, 28 December 2026 (via the coordinator)

| | Ruling |
| --- | --- |
| **#565** | **Point at the body.** On an index page that has a README body, "This page as data", OKF, links the body page (`<id>.md`). A hub with no body keeps the listing. ADR-0099 records this. |
| **DCO** | **The Lab lander adds the Operator's `Signed-off-by` when it lands Doc Kitty's commits.** The performers do not certify on his behalf. |

### 2.13 Operator ruling on width (28 December 2026, after PR B)

Reading pages stay at 36rem, from Open Kitty Design 0.2.0. The homepage and the ecosystem catalogue keep Doc Kitty's 60rem column, as site PR B (#24) ships them.

Measured at 1440 px:

| Width | Pixels | Characters per line |
| --- | --- | --- |
| 36rem | 576 | about 78 |
| 60rem | 816 (the frame limits it) | about 104 |

The homepage's body sections, at about 109 characters per line, were accepted as they are.
