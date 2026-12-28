---
work_package_id: WP02
title: Guildhall homepage
dependencies:
- WP01
requirement_refs:
- FR-002
- FR-003
- FR-004
- FR-005
- FR-006
- NFR-002
planning_base_branch: issue-21-open-door
merge_target_branch: issue-21-open-door
branch_strategy: Planning artifacts for this mission were generated on issue-21-open-door. During /spec-kitty.implement this WP may branch from a dependency-specific base, but completed changes must merge back into issue-21-open-door unless the human explicitly redirects the landing branch.
subtasks:
- T003
- T004
- T005
- T006
phase: Phase 1 - PR A
history: []
agent_profile: frontend-freddy
authoritative_surface: src/components/SiteMetadataBand.astro
create_intent:
- src/components/SiteMetadataBand.astro
- src/styles/site.css
execution_mode: code_change
owned_files:
- src/components/SiteMetadataBand.astro
- src/styles/site.css
- scripts/pages.manifest.mjs
- scripts/rewrite.mjs
tags: []
tracker_refs: []
---

# WP02: Guildhall homepage

## Subtasks

T003 Manifest page frontmatter (`tableOfContents: false` on the root); booleans in `frontmatter()`; test
T004 `dk:metadata-band` slot with a generic root-page predicate and a quiet variant
T005 Root layout CSS: card beside lead, uncropped; stacks below 64rem
T006 Invitations as prominent actions; tolerant of their absence

## Independent test

At 1440/1024 the card and the lead sit side by side; at 390 they stack; no TOC; quiet band; one H1.

See [plan.md](../plan.md) for the design.
