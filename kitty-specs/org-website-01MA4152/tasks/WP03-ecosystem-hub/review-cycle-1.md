---
affected_files: []
cycle_number: 1
mission_slug: org-website-01MA4152
reproduction_command:
reviewed_at: '2026-12-18T07:48:34Z'
reviewer_agent: claude::reviewer-renata
wp_id: WP03
---

# WP03 review, cycle 1: changes requested (reviewer-renata)

Verified and passing: `npm test` (17/17); assemble with stub WP04 pages; `npm run build`; `npm run check:built-links` OK; six 640x320 WebP cards, 16.9 KB to 25.7 KB (NFR-001); axe (wcag2a/aa, 21aa, 22aa) 0 violations on /ecosystem/ in light and dark; no nested anchors; 6 images with non-empty alt; 12 links whose names include the repository name; descriptions match the .github README ecosystem table (and README line 28 for the Spec Kitty "where Open Kitty began" clause); image paths exist; alt text follows assets/README.md scenes; all six docs URLs answer 200; the companion commit be5be62 on feat/ecosystem-catalogue equals the draft without its DRAFT note and the default `<source>/ecosystem.yaml` path assembles cleanly.

## Issue 1 (blocking, FR-010): an unreadable image fails without naming the entry

FR-010: "a missing required field, an unreadable image or a malformed URL fails the build with a message that names the entry." Only existence is checked (`scripts/catalogue.mjs:72`, `fs.existsSync`). An image path that exists but is not a readable image fails later, inside sharp (`scripts/catalogue.mjs:94-97`), with no entry named:

```
image: README.md   ->  "Input file contains unsupported image format"
image: assets      ->  passes validation (a directory exists), then sharp fails the same way
```

Fix: in `buildCatalogue`, wrap the sharp call per entry and rethrow as `[catalogue] repositories[i] (<id>): image "<path>" could not be read: <cause>`, or collect such failures and report them together; and make the existence check require a regular file (`fs.statSync(...).isFile()`), so a directory is reported as not found by the validator.

## Issue 2 (blocking, checklist item 4 FR coverage): no test for the unreadable-image case

`scripts/tests/catalogue.test.mjs` covers missing field, bad URL, duplicate id, unknown key and missing image, but not an unreadable image. Add a test that runs `buildCatalogue` (or `assemble`) on a fixture whose `image` points to a non-image file and asserts the error names `repositories[0] (<id>)`. A fixture under `scripts/tests/fixtures/catalogue/**` (owned by this WP) is the right place.

## Non-blocking (fix if convenient, otherwise leave)

- `scripts/catalogue.mjs:85`: a YAML syntax error surfaces as the raw parser message without the file name. Prefix it with `[catalogue] <file>:` so the build log says which file is broken.
- `src/styles/ecosystem.css:27`: `font-size: var(--sl-text-h4)` is a Starlight token; T012 asks for `--dk-*` tokens only (for example `--dk-text-xl`), or drop the override and keep hub.css's `--dk-text-lg`.
- `catalogue/ecosystem.yaml:30`: Wayfinder's alt "The Wayfinder banner." is thinner than the other five, which describe the scene. Suggest: "A brass compass rose with cat ears beside the words Spec Kitty Wayfinder, a compass for architectural evolution." (Keep the companion commit in sync if changed.)
- hub.css gives `.dk-hub__card:hover` a background change and title underline, built for card-wide links. On these non-link cards that hover suggests the whole card is clickable. Consider neutralising the hover for `.ok-repo` in ecosystem.css.

## Anti-pattern checklist

1 Dead code PASS (validateCatalogue/buildCatalogue reached from scripts/assemble.mjs:98-102). 2 Synthetic fixture PASS (tests call the production validator and assemble). 3 Silent empty return PASS (isUrl's catch returns false by design). 4 FR coverage FAIL (FR-010 unreadable image untested and unimplemented). 5 Frozen surface PASS. 6 Locked decision PASS (C-004: site-local, nothing upstream). 7 Shared-file ownership PASS (only owned files changed; assemble.mjs hook belongs to WP02 and is untouched). 8 Production fragility PASS (build-time throws are fail-loud by FR-010 design).
