---
work_package_id: WP04
title: Site-authored pages
dependencies:
- WP01
requirement_refs:
- FR-006
- FR-007
- FR-008
- C-005
- C-006
- SC-004
planning_base_branch: mission/org-website
merge_target_branch: mission/org-website
branch_strategy: Planning artifacts for this mission were generated on mission/org-website. During /spec-kitty.implement this WP may branch from a dependency-specific base, but completed changes must merge back into mission/org-website unless the human explicitly redirects the landing branch.
base_branch: kitty/mission-org-website-01MA4152
base_commit: b3b4e42d1c871a8bd201e49b108209ad0d3f4a32
created_at: '2026-12-18T07:41:13.765518+00:00'
subtasks:
- T014
- T015
- T016
phase: Phase 2 - Foundations and stories
history:
- at: '2026-12-18T06:55:00Z'
  actor: claude
  action: Prompt generated via /spec-kitty.tasks
agent_profile: comms-cleo
authoritative_surface: content/
create_intent:
- content/ways-of-working.md
- content/foundations.md
- content/acknowledgements.md
execution_mode: code_change
owned_files:
- content/**
role: implementer
tags: []
tracker_refs: []
---

# Work Package Prompt: WP04 - Site-authored pages

## Do This First: Load Agent Profile

Load the `comms-cleo` profile with the `/spk-charter-profile-load` skill before you read anything else.

## Objective

Three pages authored in this repository (the Operator's ruling: the new pages live in the site repository). Requirements: FR-006, FR-007, FR-008, C-005, C-006. They are written **by reference**: introduce and link, never retype the authoritative text. They are drafts for the Operator's approval. They use doc-kitty frontmatter (`title`, `description`, `doc_status: draft` until approved, `updated`, `kind`).

## Branch Strategy

Planning base and merge target: `mission/org-website`. Run `spec-kitty agent action implement WP04 --agent claude --mission org-website-01MA4152`.

## Subtasks

### T014 - Ways of working

Introduce how Open Kitty works, one short paragraph each, with links to:
- Wayfinder and OCDD (`docs/context/methodology.md`, quoting only its three-line motto, which the `.github` README already quotes);
- Open Packs (packs of reusable ways of working, and its site);
- governance by S3 (the site's `/governance/` page and sociocracy30.org);
- Spec Kitty Charter (contextual governance).
Use the `.github` README's "How we want to work" list as the spine, linking each item to where it is developed.

### T015 - Foundations

The philosophical foundations: purpose before procedure; human in charge; freedom with responsibility; learning from evidence; joy and craftsmanship (the motto). Each is linked to the creed (`/values/`), the governance page, OCDD and S3's principles. Keep it short. The wording belongs to the Operator.

### T016 - Acknowledgements

The list the Operator asked for. Every item cites its source:
- GitHub's Spec Kit: Spec Kitty derives from it (spec-kitty `NOTICE`; the history begins 2025-08-21).
- Priivacy.ai (GitHub org `Priivacy-ai`) and Robert Douglass (`robertDouglass`), for the original Spec Kitty (first Spec Kitty commit on 2025-10-07; HISTORY.md on the authorised transfer).
- Stijn Dejongh (`stijn-dejongh`), for the doctrine foundations through the agent-augmented development quickstart (`sddevelopment-be/quickstart_agent-augmented-development`; HISTORY.md).
- The members of the former spec-kitty GitHub organisation, named individually (name or login only). The Operator provides the list; until then the section is a placeholder. This is a close-out item, not a blocker.
- The Spec Kitty / Open Kitty community contributors, credited as a whole: link each ecosystem repository's GitHub contributors page (`/graphs/contributors`) and Spec Kitty's CONTRIBUTORS.md. Do not list commit authors by name (the Operator's ruling of 2026-12-18).
- Others with verified sources, offered for the Operator's choice: Common Docs (Christopher Skene), Sociocracy 3.0, the HumanLayer show-me skill.

## Definition of Done

All three pages build and pass `dockitty-check-links`. The acknowledgements list has gone to the Operator and he has approved it. `doc_status` flips to `active` only after his approval.
