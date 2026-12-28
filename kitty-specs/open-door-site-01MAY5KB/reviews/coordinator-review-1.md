# Coordinator review: WP01–WP05 (open-door-site-01MAY5KB)

- **Reviewer:** `open-door-coordinator`, the Operation Open Door coordinating session. It wrote none of this code.
- **Authority:** the Operator's ruling of 28 December 2026 (via AskUserQuestion) that the coordinator reviews and records the WP approvals. The Operator still confirms the PR before it lands.
- **Reviewed:** PR #22 at head `57eaef0`, rebuilt independently from the branch in the coordinator's own container. It was built against open-kitty/.github `op/open-door-invitations` (PR #18) and `op/open-door-descriptions` (PR #19). It was checked in Chromium (Playwright) and by inspecting `dist/`.
- **CI:** `build` was green on `57eaef0`, including the axe step.

| WP | Independent test | Evidence | Verdict |
| --- | --- | --- | --- |
| WP01 theme and share image | `og:image` is the 1200×630 site preview on `/`, a routed page and `/ecosystem/` | `og:image:width/height` = 1200/630 on all 10 pages. `.build/social-preview.png` is 1200×630, and its title and shield were checked visually. The consumer layer `src/theme.mjs` uses `extends: openKittyTheme`, with no parallel theme system. | **approved** |
| WP02 guildhall homepage | Card and lead side by side at 1440/1024 and stacked at 390; no TOC; quiet band; one H1 | Screenshots at 1440 dark/light and 390 light: the card is uncropped beside the lead, with no `data-has-toc` on `/`. The quiet band shows status and date only. One `<h1>` on every page. The root predicate compares the path with `BASE_URL`, so no page is named. | **approved**, with polish notes 1–2 below as non-blocking |
| WP03 descriptions and community | Routed pages show the Governance link; descriptions don't repeat the first paragraph | The Governance category link is on exactly the five routed pages (CoC, foundations, governance, values, ways-of-working) and on no others. On the CoC page the incident alert comes before it. With .github#19, the governance and history descriptions are the approved wording. One frontmatter block per page; `validate` passes. | **approved**. The description outcome depends on .github#19 landing *after* this PR |
| WP04 catalogue | Equal-height cards with aligned links; images uncropped; jump targets exist | Ten cards at 1440 (4 rows), 1024 (5) and 390 (10): no row has unequal heights or misaligned last links. All ten images render at their natural 2:1 ratio with alt text, checked after lazy-load. Every jump target exists. Lifecycle sections are unchanged; no new tier. | **approved**. Note 3: cite the source of the "Capabilities" wording in the PR body |
| WP05 a11y and verification | axe clean in both themes; verification passes | CI's axe step is green. The one exception is named and narrow (doc-kitty#567). No giscus.app request before the click at 1440, 1024 or 390, and the disclosure is present. `npm test` 39/39. | **approved** |

## Non-blocking notes

1. The "·" separator between the two invitation buttons renders as a lone dot in the gap.
2. At 390 px the invitations sit about two screens below the top. The boards put them before the illustration on mobile. Change this only if visual order and DOM order stay coherent.
3. Name the source of the "Capabilities" heading wording in the PR body.

## Limits

- I did not re-run the performer's 209 Playwright checks or the axe script locally. I relied on CI for axe.
- The share PNG is 1.9 MB, because Doc Kitty re-encodes it. That is within platform limits, but heavy.
- Screen-reader behaviour was not tested with a real assistive technology.
