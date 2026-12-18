---
work_package_id: WP02
title: Content assembly from .github
dependencies:
- WP01
requirement_refs:
- FR-003
- FR-004
- FR-005
- C-001
planning_base_branch: mission/org-website
merge_target_branch: mission/org-website
branch_strategy: Planning artifacts for this mission were generated on mission/org-website. During /spec-kitty.implement this WP may branch from a dependency-specific base, but completed changes must merge back into mission/org-website unless the human explicitly redirects the landing branch.
base_branch: kitty/mission-org-website-01MA4152
base_commit: d9bcb296fbff06340a18bd263fb3b5a9849d184b
created_at: '2026-12-18T07:41:03.150745+00:00'
subtasks:
- T005
- T006
- T007
- T008
- T009
phase: Phase 2 - Foundations and stories
history:
- at: '2026-12-18T06:55:00Z'
  actor: claude
  action: Prompt generated via /spec-kitty.tasks
agent_profile: node-norris
authoritative_surface: scripts/
create_intent:
- scripts/assemble.mjs
- scripts/pages.manifest.mjs
- scripts/rewrite.mjs
- scripts/tests/assemble.test.mjs
execution_mode: code_change
owned_files:
- scripts/assemble.mjs
- scripts/pages.manifest.mjs
- scripts/rewrite.mjs
- scripts/tests/assemble.test.mjs
- scripts/tests/fixtures/github/**
role: implementer
tags: []
tracker_refs: []
---

# Work Package Prompt: WP02 - Content assembly from .github

## Do This First: Load Agent Profile

Load the `node-norris` profile with the `/spk-charter-profile-load` skill before you read anything else.

## Objective

Write `.build/docs/` from two inputs: (a) a read-only checkout of `open-kitty/.github`, and (b) the site-authored `content/` tree. Requirements: FR-003, FR-004, FR-005. The Operator's ruling: "pull them in if able, otherwise reformat them to match doc-kitty standards". The body text stays the `.github` text; only frontmatter, the leading H1 and links are adapted.

## Branch Strategy

Planning base and merge target: `mission/org-website`. Lanes come from `lanes.json`. Run `spec-kitty agent action implement WP02 --agent claude --mission org-website-01MA4152`.

## Subtasks

### T005 - Manifest

`scripts/pages.manifest.mjs` exports a list of `{ source, target, title, description, sidebarOrder }`:

| source | target | route |
|---|---|---|
| `README.md` | `README.md` | `/` (landing) |
| `foundation/CREED.md` | `values.md` | `/values/` |
| `foundation/GOVERNANCE.md` | `governance.md` | `/governance/` |
| `foundation/HISTORY.md` | `history.md` | `/history/` |

The descriptions are one sentence each, drawn from the file's own opening. Use `doc_status: active` and `updated:` from the source file's last commit date when git is available, or else from the build time.

### T006 - Frontmatter and H1

- Prepend YAML frontmatter (`title`, `description`, `doc_status`, `updated`, `kind`: `Hub` for the landing page, `Explanation` otherwise).
- Remove the first `# ` heading (Starlight renders the title), but keep a landing-page heading as the title.

### T007 - Links and images

- A relative `.md` link to another manifest source becomes its route (`CREED.md` becomes `/values/`, `../README.md` becomes `/`). Anchors are kept.
- Any other relative link becomes `https://github.com/open-kitty/.github/blob/main/<resolved path>`.
- `<img src="assets/...">` and `![](assets/...)` copy the asset into `public/foundation-assets/` and point at `/foundation-assets/...`.
- Absolute URLs are left untouched.

### T008 - Merge and CLI

- `node scripts/assemble.mjs --source <dir> [--catalogue <file>]`. `--source` defaults to `.github-content`.
- Clear `.build/docs`, copy `content/**`, write the manifest pages, and call the catalogue step from WP03 (`scripts/catalogue.mjs`) when it is present.
- Fail if a manifest source is missing, or if a target collides with a `content/` file.
- Add the `npm run assemble` script.

### T009 - Tests

`node --test scripts/tests/` with a small fixture `.github` tree: frontmatter is present; the H1 is removed; the three kinds of link rewriting work; a missing source fails; a collision fails.

## Definition of Done

Against the real `.github` checkout, `npm run assemble && npm run validate` pass, and the built pages show the creed, governance and history text verbatim apart from links.

## Risks

The README's HTML `<img>` with `width="100%"`, and links with anchors.
