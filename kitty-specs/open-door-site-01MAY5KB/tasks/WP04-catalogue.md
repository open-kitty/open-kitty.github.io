---
work_package_id: WP04
title: Catalogue
dependencies: []
requirement_refs:
- FR-008
planning_base_branch: issue-21-open-door
merge_target_branch: issue-21-open-door
branch_strategy: Planning artifacts for this mission were generated on issue-21-open-door. During /spec-kitty.implement this WP may branch from a dependency-specific base, but completed changes must merge back into issue-21-open-door unless the human explicitly redirects the landing branch.
subtasks:
- T009
- T010
phase: Phase 1 - PR A
history: []
agent_profile: frontend-freddy
authoritative_surface: src/pages/ecosystem.astro
create_intent: []
execution_mode: code_change
owned_files:
- src/pages/ecosystem.astro
- src/components/RepositoryCards.astro
- src/styles/ecosystem.css
tags: []
tracker_refs: []
---

# WP04: Catalogue

## Subtasks

T009 Jump list and principal heading ('Capabilities', from the README table)
T010 Equal-height cards, bottom-aligned links, natural-ratio images, responsive columns

## Independent test

Cards in a row are equal height with aligned links; images uncropped; jump list targets exist.

See [plan.md](../plan.md) for the design.
