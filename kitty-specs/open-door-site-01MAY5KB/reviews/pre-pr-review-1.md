# Pre-PR review 1: PR A (aggregate diff, origin/main..issue-21-open-door)

**Reviewer**: an independent adversarial reviewer, a separate agent given the diff and the constraints rather than the implementer's conclusions. It built scratch copies of the branch and of origin/main, and exercised them in Playwright at 1280, 1024 and 390 px in both themes and with `DK_BASE=/preview`.
**Verdict**: HOLD, with 11 findings, all folded below.
**Approval**: the work packages remain `for_review`; approving them is for the Operator (or a reviewer he names), not the implementer.

| # | Severity | Finding | Disposition |
| --- | --- | --- | --- |
| 1 | major | The lead's `flow-root` rule outranked the invitations' `display: flex`, so the two actions touched at wide widths | Fixed (dbdfdd4); the verification now measures the gap |
| 2 | major | The category link came before the "comments are public" disclosure, and on the code of conduct before the incident warning; the URL was linked twice | Fixed: warning, then link, then disclosure; one link |
| 3 | minor | The a11y check's cross-protocol redirect for production URLs throws | Fixed: same-site absolute URLs are answered from dist/ |
| 4 | minor | The experimental-rule branch never ran | Removed |
| 5 | note | The a11y check catches real violations; the upstream exception is narrow | No change; open-kitty/doc-kitty#567 cited |
| 6 | minor | The invitations selector would hide words between the links (`font-size: 0`) | Fixed: the separator stays visible |
| 7 | minor | The bands still repeat the opening until .github carries the descriptions; frontmatter edge cases (byte-order mark, empty block, end of file) | open-kitty/.github#19 (wording approved by the Operator) carries the descriptions; edge cases handled and tested |
| 8 | minor | The share-image test could not tell fitting from cropping | Fixed: a fixture with a coloured edge per side; mutation-checked (a cover crop fails it) |
| 9 | minor | No test of the manifest guard; the root marker depended on the band showing | Guard tested; marker set on the root whatever the status |
| 10 | note | README said the description shows on every page | Fixed |
| 11 | note | CI time with the Chromium install | To be watched on the draft PR's run |

Re-run after the folds: `npm test` 39/39; assemble, validate, build, reserved-paths and built-links pass; axe finds no violations in 40 page views; the Playwright outcome checks pass 209/209.
