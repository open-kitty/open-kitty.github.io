---
work_package_id: WP03
title: Reading descriptions and community link
dependencies: []
requirement_refs:
- FR-007
- FR-009
planning_base_branch: issue-21-open-door
merge_target_branch: issue-21-open-door
branch_strategy: Planning artifacts for this mission were generated on issue-21-open-door. During /spec-kitty.implement this WP may branch from a dependency-specific base, but completed changes must merge back into issue-21-open-door unless the human explicitly redirects the landing branch.
subtasks:
- T007
- T008
phase: Phase 1 - PR A
history: []
agent_profile: frontend-freddy
authoritative_surface: scripts/discussion-routes.mjs
create_intent: []
execution_mode: code_change
owned_files:
- scripts/discussion-routes.mjs
- scripts/tests/discussion-routes.test.mjs
tags: []
tracker_refs: []
---

# WP03: Reading descriptions and community link

## Subtasks

T007 Site-owned descriptions for governance and history (Operator-approved wording)
T008 Category link under 'Discussing this page' from `discussion-routes.mjs`; test

## Independent test

Routed pages show the Governance link; descriptions no longer repeat the first paragraph.

See [plan.md](../plan.md) for the design.
