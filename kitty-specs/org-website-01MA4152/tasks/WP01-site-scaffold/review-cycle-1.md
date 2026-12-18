---
affected_files: []
cycle_number: 1
mission_slug: org-website-01MA4152
reproduction_command:
reviewed_at: '2026-12-18T07:38:29Z'
reviewer_agent: claude::reviewer-renata
wp_id: WP01
---

# WP01 review feedback (cycle 1) - reviewer-renata

Verified first-hand: `npm ci` and `ASTRO_TELEMETRY_DISABLED=1 npm run build` succeed against a stub `.build/docs` (README + values, ways-of-working, foundations, governance, history, acknowledgements) and `.build/ecosystem.json`; dist holds index.html, sitemap-index.xml, rss.xml, llms.txt, api/index.json and api/pages/*. Pins match open-kitty/wayfinder/site/package.json exactly (doc-toolkit 0.8.3, astro 7.4.0, starlight 0.42.6, markdown-remark 7.3.3, sitemap 3.7.4). BASE is '' in both astro.config places. `.npmrc` holds no token. All eight scripts from T001 are declared (I1 satisfied). Nothing in src/ or astro.config.mjs hard-codes a /<repo> base.

## Issue 1 (blocking) - T003: bibliography and tools collections missing
`src/content.config.ts:4-10` registers only `docs`. T003 says "Bibliography and tools collections as in the guide", and doc-kitty `docs/guides/consumer-setup.md` step 4 registers `bibliography` (docKittyBibliographyLoader/Schema) and `tools` (docKittyToolsLoader/Schema) alongside `docs`.
Fix: import the four symbols from `@open-kitty/doc-toolkit/schema` and add the two collections as in the guide; re-run the smoke build.

## Issue 2 (blocking) - .gitignore duplicates the whole Spec Kitty auto-managed block
`.gitignore:79-156` repeats lines 1-78 verbatim, including a second `# >>> Spec Kitty agent files (auto-managed; lines in this block are replaced) >>>` marker (line 99). Two copies of a block the CLI rewrites in place invites drift between them. (It may have been appended by the CLI during the implement action; either way it is in the WP commit.)
Fix: keep only the base 78 lines plus the "Site build (open-kitty.github.io)" section (node_modules/, dist/, .astro/, .build/, public/ecosystem/, public/foundation-assets/, .github-content/).

## Issue 3 (should fix, or justify in the commit) - sidebar deviates from T002
`src/navigation.mjs:12-31` uses Welcome / Ecosystem / "Who we are" (Values, Ways of working, Foundations, Governance) / "Where we come from" (History, Acknowledgements). T002 specifies Home, Ecosystem, About (Values, Ways of working, Foundations, Governance, History), Acknowledgements. Either follow T002 or record the reason for the change.

## Notes (non-blocking)
- `npm run check:built-links` currently fails only on `/ecosystem/` (no route yet); expected until the hub route lands in a later WP. Make sure that WP owns closing NFR-003.
- Anti-pattern checklist: dead code N/A (config/route modules wired by Astro); synthetic-fixture N/A (no tests in this WP); silent empty return PASS; FR coverage N/A for a scaffold (smoke build verified by reviewer; FR-001/FR-002 content and gates land in later WPs); frozen surface PASS; locked decision PASS; shared-file ownership PASS (package.json/.gitignore owned by WP01 only); production fragility PASS.
