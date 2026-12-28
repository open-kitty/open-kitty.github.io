# Pre-PR review 2: PR B (aggregate diff, origin/main..issue-21-open-door-b)

**Reviewer**: an independent adversarial reviewer, a separate agent given the diff and the constraints rather than the implementer's conclusions. It built a scratch copy of the branch and one of origin/main (`git archive` and `npm ci`) and compared them in Playwright at 1440, 1024, 720@2x (200% zoom), 390, 320 and 195@2x, in both themes.
**Verdict**: HOLD, with 2 blockers, 4 minor findings and 3 notes, all folded below.

| # | Severity | Finding | Disposition |
| --- | --- | --- | --- |
| 1 | blocker | Design 0.2.0 sets `--dk-width-content: 36rem`. On every page the column shrank from 960 to 576 px: the catalogue fell to one column, and the homepage lead and invitations dropped below the card. Nothing disclosed it | Fixed: the root and the catalogue keep 60rem (scoped site CSS); reading pages keep Design's 36rem measure. Documented in the README; re-measured (960 px and 3 cards a row; 576 px on reading pages) |
| 2 | blocker | Six commit messages named a model in the co-author trailer | Fixed: reworded to main's `Co-Authored-By: Claude` convention, every commit re-signed, tree unchanged |
| 3 | minor | WP06's branch fields and the spec header still named issue-21-open-door | Fixed |
| 4 | minor | WP06's lifecycle was recorded after the work, with a forced move to for_review; status.json was re-materialised | Disclosed in the PR body |
| 5 | minor | The tests checked less than their names said; nothing in CI asserted "no master in dist" | Fixed: content pages are checked for hero_image beside title_backdrop, the creed's `true` and a plain page are asserted, and a CI step refuses a published master (mutation-checked) |
| 6 | minor | WP06 said tables stack below 40rem; Design sets 30rem | Fixed in WP06 |
| 7 | note | The stack marker appears in the OKF and page-data copies | Kept, being Doc Kitty's invisible comment syntax; stated in the PR body |
| 8 | note | `footer.pageFormats.label` repeats the default | Kept, so the label is explicit |
| 9 | note | The README is accurate | It now also states the column widths |

The reviewer verified that these hold:
- the selection;
- the assembly;
- WebP-only serving;
- og:image;
- one H1;
- Pagefind;
- print;
- contrast on the real pixels (lowest 5.9:1, with a long title);
- crop and reflow down to 195@2x;
- tables;
- OKF links;
- PR A's comments and routing.

Re-run after the folds:
- `npm test` 43/43;
- validate, build, reserved paths and built links pass;
- axe: 0 violations on 56 page views;
- outcome checks: PR A 225/225, PR B 352/352;
- contrast on the scrim: at least 6.49:1.
