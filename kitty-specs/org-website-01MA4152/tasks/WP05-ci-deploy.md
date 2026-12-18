---
work_package_id: WP05
title: Build, gates and deployment
dependencies:
- WP02
- WP03
requirement_refs:
- FR-012
- C-002
- C-003
- NFR-004
- SC-001
- SC-003
planning_base_branch: mission/org-website
merge_target_branch: mission/org-website
branch_strategy: Planning artifacts for this mission were generated on mission/org-website. During /spec-kitty.implement this WP may branch from a dependency-specific base, but completed changes must merge back into mission/org-website unless the human explicitly redirects the landing branch.
base_branch: kitty/mission-org-website-01MA4152
base_commit: 6705bc908bce987a1c2e82d236c2791f17bf8d32
created_at: '2026-12-18T07:51:30.583426+00:00'
subtasks:
- T017
- T018
- T019
phase: Phase 3 - Delivery
history:
- at: '2026-12-18T06:55:00Z'
  actor: claude
  action: Prompt generated via /spec-kitty.tasks
agent_profile: implementer-ivan
authoritative_surface: .github/workflows/
create_intent:
- .github/workflows/site.yml
- scripts/check-reserved-paths.mjs
- scripts/tests/reserved-paths.test.mjs
execution_mode: code_change
owned_files:
- .github/workflows/site.yml
- scripts/check-reserved-paths.mjs
- scripts/tests/reserved-paths.test.mjs
- README.md
role: implementer
tags: []
tracker_refs: []
---

# Work Package Prompt: WP05 - Build, gates and deployment

## Do This First: Load Agent Profile

Load the `implementer-ivan` profile with the `/spk-charter-profile-load` skill before you read anything else.

## Objective

CI that builds the site from a fresh `.github` checkout, runs the gates and deploys to GitHub Pages, without a cross-repository write token and without disturbing `/<repo>/` sites. Requirements: FR-012, C-002, C-003, NFR-004, SC-003.

## Branch Strategy

Planning base and merge target: `mission/org-website`. Run `spec-kitty agent action implement WP05 --agent claude --mission org-website-01MA4152`.

## Subtasks

### T017 - Workflow

`.github/workflows/site.yml`, modelled on open-packs' `docs-site.yml` (SHA-pinned actions):
- Triggers: `pull_request`, `push` to `main`, `workflow_dispatch`, `schedule` (daily).
- Job `build` (`contents: read`, `packages: read`): checkout; checkout `open-kitty/.github` into `.github-content` (public; `persist-credentials: false`); setup-node 22 with the GitHub Packages registry and `@open-kitty` scope; `npm ci` with `NODE_AUTH_TOKEN: GITHUB_TOKEN`; `npm test`; `npm run assemble` (with `--catalogue catalogue/ecosystem.yaml` until `.github` carries the catalogue); `npm run validate`; `npm run build` with `DK_PUBLISH_DRAFTS: on` while pages are drafts; reserved-path check; built-link check; upload the Pages artifact (not on PRs).
- A one-time-setup comment: an owner sets Pages source to "GitHub Actions"; PAT fallback `DOC_TOOLKIT_TOKEN`.

### T018 - Reserved paths

`scripts/check-reserved-paths.mjs dist --catalogue <file>` fails if `dist/` has a top-level entry named after any catalogue repository id, or after `simple`.

### T019 - Deploy and README

- Job `deploy` (`pages: write`, `id-token: write`, environment `github-pages`) only on `main` and not on PRs. Concurrency `pages`, no cancel in flight.
- Rewrite the README: what the repo is, where the content lives, how to build locally (the two `.npmrc` files, `--source`), and the one-time Pages setting.

## Definition of Done

The workflow is green on the PR (build and gates). Deploy and the SC-003 check happen after merge, with the Operator's confirmation.
