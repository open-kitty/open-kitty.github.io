---
work_package_id: WP03
title: Ecosystem catalogue and hub
dependencies:
- WP02
requirement_refs:
- FR-009
- FR-010
- FR-011
- NFR-001
- NFR-002
- C-004
- SC-002
planning_base_branch: mission/org-website
merge_target_branch: mission/org-website
branch_strategy: Planning artifacts for this mission were generated on mission/org-website. During /spec-kitty.implement this WP may branch from a dependency-specific base, but completed changes must merge back into mission/org-website unless the human explicitly redirects the landing branch.
base_branch: kitty/mission-org-website-01MA4152
base_commit: d8bc1668f00e05e784fad85ec8443e21799271e2
created_at: '2026-12-18T07:45:18.592650+00:00'
subtasks:
- T010
- T011
- T012
- T013
phase: Phase 2 - Foundations and stories
history:
- at: '2026-12-18T06:55:00Z'
  actor: claude
  action: Prompt generated via /spec-kitty.tasks
agent_profile: frontend-freddy
authoritative_surface: src/pages/ecosystem.astro
create_intent:
- scripts/catalogue.mjs
- scripts/tests/catalogue.test.mjs
- catalogue/ecosystem.yaml
- src/pages/ecosystem.astro
- src/styles/ecosystem.css
execution_mode: code_change
owned_files:
- scripts/catalogue.mjs
- scripts/tests/catalogue.test.mjs
- scripts/tests/fixtures/catalogue/**
- catalogue/ecosystem.yaml
- src/pages/ecosystem.astro
- src/styles/ecosystem.css
role: implementer
tags: []
tracker_refs: []
---

# Work Package Prompt: WP03 - Ecosystem catalogue and hub

## Do This First: Load Agent Profile

Load the `frontend-freddy` profile with the `/spk-charter-profile-load` skill before you read anything else.

## Objective

A data-driven overview of the ecosystem's repositories. Requirements: FR-009, FR-010, FR-011, NFR-001, NFR-002, C-004. The catalogue's home is `open-kitty/.github/ecosystem.yaml` (the Operator's ruling). `catalogue/ecosystem.yaml` in this repo is the draft for that companion change. It is used only through `--catalogue` until `.github` carries the file, and is then deleted.

## Branch Strategy

Planning base and merge target: `mission/org-website`. Lanes come from `lanes.json`. Run `spec-kitty agent action implement WP03 --agent claude --mission org-website-01MA4152`.

## Subtasks

### T010 - Schema and validator (`scripts/catalogue.mjs`)

```yaml
version: 1
repositories:
  - id: spec-kitty               # required, kebab-case, unique
    name: Spec Kitty             # required
    description: >-              # required, 1 to 300 characters
      ...
    image: assets/repositories/spec-kitty/spec-kitty-social-preview.png  # required, path inside .github
    image_alt: ...               # required, non-empty
    github: https://github.com/open-kitty/spec-kitty   # required, https://github.com/
    docs: https://open-kitty.github.io/spec-kitty/     # optional, https URL
```

Every violation is collected and reported in one error naming `repositories[i] (<id>)` and the field. Unknown keys are an error, so typos surface.

### T011 - Images

Use sharp to resize to 640 px wide WebP at quality 78, written to `public/ecosystem/<id>.webp`. Assert each file is at most 100 KB (NFR-001). Record the width and height for the `<img>` tag (no layout shift).

### T012 - Hub page

- `src/pages/ecosystem.astro` uses the `StarlightPage` frame, after the toolkit's `lib/routes/paged-hub.astro`. Frontmatter: `title: Ecosystem`, `description`, `doc_status: active`, `kind: Hub`.
- Import `@open-kitty/doc-toolkit/styles/hub.css`. Reuse `dk-hub`, `dk-hub__list`, `dk-hub__item`, `dk-hub__title` and `dk-hub__desc`.
- The card is not one card-wide anchor, because it has two links. Use a `<div class="dk-hub__card ok-repo">` with an image, a title, a description, and two sibling links: "GitHub repository" and "Documentation". Each link's accessible name includes the repository name. Omit the docs link when `docs` is absent.
- `src/styles/ecosystem.css` holds only site-local rules: the image aspect ratio of 2:1, `border-radius`, the link row. Use `--dk-*` tokens only.
- Data: import `.build/ecosystem.json` (written by the catalogue step).

### T013 - Draft and tests

- `catalogue/ecosystem.yaml` has six entries: spec-kitty, wayfinder, spec-kitty-charter, open-packs, spec-kitty-events, doc-kitty. The descriptions are adapted from the `.github` README's ecosystem table. The images are the `assets/repositories/*/*-social-preview.png` cards. The docs URLs are the live `/<repo>/` sites, verified with HTTP 200 on 2026-12-18.
- Prepare the companion change for open-kitty/.github (`ecosystem.yaml` at its root, the draft without its DRAFT note) on a local branch. Pushing it and opening its PR are outward actions and need the Operator's confirmation (analysis finding C1).
- Tests: a valid fixture passes; a missing field, a bad URL, a duplicate id, an unknown key and a missing image each fail, naming the entry.

## Definition of Done

`/ecosystem/` shows six cards with images of at most 100 KB, alt text and working links. The validator tests pass. axe reports no violations on the page.
