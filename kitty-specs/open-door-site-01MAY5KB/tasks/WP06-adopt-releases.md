---
work_package_id: WP06
title: Adopt Doc Kitty 0.11.0 and Design 0.2.0 (PR B)
dependencies:
- WP05
requirement_refs:
- FR-101
- FR-102
- FR-103
- FR-104
- FR-105
planning_base_branch: issue-21-open-door-b
merge_target_branch: issue-21-open-door-b
branch_strategy: Planning artifacts for this mission were generated on issue-21-open-door. During /spec-kitty.implement this WP may branch from a dependency-specific base, but completed changes must merge back into issue-21-open-door-b unless the human explicitly redirects the landing branch.
subtasks:
- T013
- T014
- T015
phase: Phase 2 - PR B
history: []
agent_profile: frontend-freddy
authoritative_surface: art/chapters/
create_intent:
- art/chapters/
execution_mode: planning_artifact
owned_files:
- art/chapters/
- README.md
tags: []
tracker_refs: []
---

# WP06: Adopt Doc Kitty 0.11.0 and Design 0.2.0 (PR B)

## Subtasks

T013 Bump both packages; masters and credit in `art/chapters/`
T014 `title_backdrop` selections and `assets.titleBackdrop`
T015 Stacked-table opt-in on descriptive tables; Design footer styling

## Independent test

Openers on the selected pages only; the backdrop is never the share image; tables stack where opted in, below Design's --dk-table-stack-below (30rem in Design 0.2.0).

PR A merged from issue-21-open-door (#22); WP06 is delivered from issue-21-open-door-b, off main after #23.

See [plan.md](../plan.md) for the design.
