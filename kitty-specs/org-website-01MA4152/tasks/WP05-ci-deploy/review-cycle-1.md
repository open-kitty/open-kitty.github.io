---
affected_files: []
cycle_number: 1
mission_slug: org-website-01MA4152
reproduction_command:
reviewed_at: '2026-12-18T07:54:49Z'
reviewer_agent: claude::reviewer-renata
wp_id: WP05
---

# WP05 review, cycle 1 (reviewer-renata): changes requested

The workflow itself is sound. I ran every step locally on the fallback path: open-kitty/.github `main` with no ecosystem.yaml, plus three draft stub pages for WP04. Each step passed and the full run took about 26 s, well within NFR-004.
- `npm ci`
- `npm test`, 21/21 passing
- assemble, which took the fallback branch
- `validate`
- `build` with `DK_PUBLISH_DRAFTS=on`
- the reserved-path check
- `check:built-links`

The security checks below also all pass, and they are not the reason for this rejection.
- Permissions are least privilege per job.
- Action SHAs match open-packs' docs-site.yml.
- Both checkouts set `persist-credentials: false`.
- No cross-repository token is used.
- Deploy runs only on non-PR main.
- The deploy job uses concurrency group `pages` without cancel-in-progress.
- No `${{ }}` interpolation reaches `run:`.

Three small fixes are needed.

**Issue 1 (README accuracy, README.md:17).** The README says "set it to `'off'` to leave drafts out of the published site". That is not true today. With `DK_PUBLISH_DRAFTS=off` the build fails with `AstroUserError: The slug "ways-of-working" specified in the Starlight sidebar config does not exist`, because the hand-written sidebar (src/navigation.mjs) links the draft pages. Reword the line to say this:
- turning drafts off currently also requires removing the draft pages' entries from `src/navigation.mjs`, otherwise the build fails;
- whether drafts are published is the Operator's open decision (C-005).

Matching the workflow comment at .github/workflows/site.yml:50 ("While the pages are drafts…") with one clause would help.

**Issue 2 (T018 deviation, scripts/check-reserved-paths.mjs:19).** T018 says the check fails if dist/ has a top-level entry named after any catalogue repository id, *or after `simple`*. `simple` is not reserved. I verified that `mkdir dist/simple` passes the check with rc=0. Fix it as follows:
- add `simple` to the reserved names, or as a separate constant with a comment that cites C-003 / `/spec-kitty/simple/`;
- add a test assertion for it.

**Issue 3 (silent pass of a gate, scripts/check-reserved-paths.mjs:26).** The main-guard ``import.meta.url === `file://${process.argv[1]}` `` is false whenever:
- the script path contains characters that are percent-encoded in a URL, such as a space;
- the path is reached through a symlink;
- the script runs on Windows.

When the guard is false, the script does nothing and exits 0 with no output, so the gate silently passes. I verified this: a copy at a path containing a space, with a `dist/newrepo` clash, exits 0. A symlinked invocation also exits 0. CI paths do not hit this today, but a gate must fail closed. Use either of these:
- `import { pathToFileURL } from 'node:url'` and `import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href`;
- move `reservedClashes`/`KNOWN_PROJECT_SITES` into a small module and keep the CLI file with no guard.

**Suggestions (not blocking):**
- The unit test covers only `reservedClashes`. Catalogue reading is untested, including the missing-file skip and ids from the catalogue being reserved. A test that runs the CLI against a temporary dist and a temporary catalogue would cover the actual C-003 path. An empty catalogue file currently fails with a TypeError (rc=1). That is fail-closed and acceptable, but a clear message would be better.
- C-003 says no top-level path named after *any organisation repository*. The reserved set is the catalogue plus a hard-coded list, so an uncatalogued org repo with Pages would not be protected. Note this limitation in the script header, or derive the list from the org's repositories.
- README.md:15 says "on every push here". Make that "on every push to `main`" (PRs build but do not deploy).
- `timeout-minutes: 15` is fine, but NFR-004 is 10 minutes. Consider 10 so the budget is enforced, and give the deploy job a timeout too.

Anti-pattern checklist:
1. Dead code: PASS. `reservedClashes` is called by the CLI and the workflow.
2. Synthetic fixture: PASS, but the CLI and catalogue path are untested (see the suggestions).
3. Silent empty return: FAIL (Issue 3).
4. FR coverage: N/A. FR-012 is workflow configuration and verified on the PR.
5. Frozen surface: PASS.
6. Locked decision: PASS.
7. Shared-file ownership: PASS. README.md is owned by WP05 only.
8. Production fragility: PASS.
