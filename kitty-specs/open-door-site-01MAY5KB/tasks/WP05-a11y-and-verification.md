---
work_package_id: WP05
title: axe in CI and browser verification
dependencies:
- WP01
- WP02
- WP03
- WP04
requirement_refs:
- FR-010
- NFR-001
- NFR-003
- NFR-004
- SC-001
- SC-003
- SC-004
planning_base_branch: issue-21-open-door
merge_target_branch: issue-21-open-door
branch_strategy: Planning artifacts for this mission were generated on issue-21-open-door. During /spec-kitty.implement this WP may branch from a dependency-specific base, but completed changes must merge back into issue-21-open-door unless the human explicitly redirects the landing branch.
subtasks:
- T011
- T012
phase: Phase 1 - PR A
history: []
agent_profile: frontend-freddy
authoritative_surface: scripts/check-a11y.mjs
create_intent:
- scripts/check-a11y.mjs
- scripts/verify-site.mjs
execution_mode: planning_artifact
owned_files:
- scripts/check-a11y.mjs
- scripts/verify-site.mjs
- .github/workflows/site.yml
- package.json
- package-lock.json
tags: []
tracker_refs: []
---

# WP05: axe in CI and browser verification

## Subtasks

T011 `scripts/check-a11y.mjs` (axe, both themes, every page) and the CI step
T012 Playwright verification across themes and viewports; giscus request assertion

## Independent test

axe clean in both themes; the verification script passes.

See [plan.md](../plan.md) for the design.
