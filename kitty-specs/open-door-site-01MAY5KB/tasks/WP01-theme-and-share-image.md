---
work_package_id: WP01
title: Theme layer and share image
dependencies: []
requirement_refs:
- FR-001
- SC-002
planning_base_branch: issue-21-open-door
merge_target_branch: issue-21-open-door
branch_strategy: Planning artifacts for this mission were generated on issue-21-open-door. During /spec-kitty.implement this WP may branch from a dependency-specific base, but completed changes must merge back into issue-21-open-door unless the human explicitly redirects the landing branch.
subtasks:
- T001
- T002
phase: Phase 1 - PR A
history: []
agent_profile: frontend-freddy
authoritative_surface: src/theme.mjs
create_intent:
- src/theme.mjs
execution_mode: code_change
owned_files:
- src/theme.mjs
- astro.config.mjs
- scripts/assemble.mjs
- scripts/tests/assemble.test.mjs
tags: []
tracker_refs: []
---

# WP01: Theme layer and share image

## Subtasks

T001 Consumer theme layer `src/theme.mjs` extending `openKittyTheme`, wired in `astro.config.mjs`
T002 Assembly derives `.build/social-preview.png` (1200x630, uncropped) from the .github preview; test

## Independent test

`og:image` on `/`, a routed page and `/ecosystem/` is the 1200x630 site preview with its title and shield intact.

See [plan.md](../plan.md) for the design.
