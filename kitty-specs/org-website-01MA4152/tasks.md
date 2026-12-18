# Tasks: Open Kitty organisation website

**Mission**: org-website-01MA4152 | **Spec**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md)
**Planning base / merge target**: `mission/org-website`

## Subtask Index

| ID | Description | WP | Parallel |
|----|-------------|----|----------|
| T001 | Project manifest, scope `.npmrc`, toolkit pin, `.gitignore` entries | WP01 | |
| T002 | `astro.config.mjs` at the domain root with a hand-written sidebar | WP01 | |
| T003 | Content collection on `.build/docs` and the discovery routes | WP01 | |
| T004 | Smoke build from a stub `.build/docs` | WP01 | |
| T005 | Pages manifest: which `.github` files become which routes | WP02 | |
| T006 | Assembly: frontmatter injection and H1 handling | WP02 | |
| T007 | Link and image rewriting | WP02 | |
| T008 | Merge the site-authored `content/` tree; wire `npm run assemble` | WP02 | |
| T009 | Unit tests for assembly | WP02 | |
| T010 | Catalogue schema and validator | WP03 | [P] |
| T011 | Image derivation (WebP, at most 100 KB) | WP03 | [P] |
| T012 | Hub page `/ecosystem/` with hub.css reuse | WP03 | |
| T013 | Catalogue draft for the `.github` companion change, and tests | WP03 | |
| T014 | Ways-of-working page (by reference) | WP04 | [P] |
| T015 | Foundations page (by reference) | WP04 | [P] |
| T016 | Acknowledgements page with the sourced credit list | WP04 | |
| T017 | Workflow: checkout `.github`, install, assemble, gates, build | WP05 | |
| T018 | Reserved-path check (C-003) | WP05 | [P] |
| T019 | Deploy job and freshness schedule | WP05 | |

## Phase 1 - Setup

### WP01 - Site scaffold and toolkit wiring

**Prompt**: [tasks/WP01-site-scaffold.md](./tasks/WP01-site-scaffold.md)
**Goal**: a buildable doc-kitty site at the domain root. **Priority**: P1.
**Independent test**: `npm run build` against a stub docs tree produces `dist/index.html`, `dist/sitemap-index.xml`, `dist/rss.xml`, `dist/llms.txt` and `dist/api/index.json`.

T001 Project manifest, scope `.npmrc`, toolkit pin, `.gitignore` entries (WP01)
T002 `astro.config.mjs` at the domain root with a hand-written sidebar (WP01)
T003 Content collection on `.build/docs` and the discovery routes (WP01)
T004 Smoke build from a stub `.build/docs` (WP01)

Dependencies: none.
Risks: base `''` at the root; toolkit pin drift (pin 0.8.3, as Wayfinder does).

## Phase 2 - Foundations and stories

### WP02 - Content assembly from `.github`

**Prompt**: [tasks/WP02-content-assembly.md](./tasks/WP02-content-assembly.md)
**Goal**: pull in the README, CREED, GOVERNANCE and HISTORY with frontmatter and rewritten links, merged with `content/`. **Priority**: P1.
**Independent test**: `npm run assemble -- --source <.github checkout>` writes `.build/docs/` that passes `dockitty-validate-frontmatter`, and every link in it resolves.

T005 Pages manifest (WP02)
T006 Frontmatter injection and H1 handling (WP02)
T007 Link and image rewriting (WP02)
T008 Merge `content/`; wire `npm run assemble` (WP02)
T009 Unit tests for assembly (WP02)

Dependencies: WP01.

### WP03 - Ecosystem catalogue and hub

**Prompt**: [tasks/WP03-ecosystem-hub.md](./tasks/WP03-ecosystem-hub.md)
**Goal**: a validated YAML catalogue rendered as image cards with GitHub and docs links. **Priority**: P1.
**Independent test**: with the draft catalogue, `/ecosystem/` lists six repositories, each with an image of at most 100 KB, alt text, a GitHub link and a docs link. An invalid entry fails the build and the message names it.

T010 Catalogue schema and validator (WP03)
T011 Image derivation (WP03)
T012 Hub page `/ecosystem/` (WP03)
T013 Catalogue draft and tests (WP03)

Dependencies: WP02, which owns the assembly entry point that calls the catalogue module.

### WP04 - Site-authored pages

**Prompt**: [tasks/WP04-site-pages.md](./tasks/WP04-site-pages.md)
**Goal**: ways of working, foundations and acknowledgements, written by reference. **Priority**: P2.
**Independent test**: every outbound link on the three pages answers, and every credit cites a source.

T014 Ways-of-working page (WP04)
T015 Foundations page (WP04)
T016 Acknowledgements page (WP04)

Dependencies: WP01. The Operator approves the wording before publication.

## Phase 3 - Delivery

### WP05 - Build, gates and deployment

**Prompt**: [tasks/WP05-ci-deploy.md](./tasks/WP05-ci-deploy.md)
**Goal**: CI that builds from a fresh `.github` checkout, runs the gates and deploys to Pages. **Priority**: P1.
**Independent test**: the workflow passes on the PR. After merge and Pages enablement, the root URL answers and the `/<repo>/` sites still answer.

T017 Workflow: checkout, install, assemble, gates, build (WP05)
T018 Reserved-path check (WP05)
T019 Deploy job and freshness schedule (WP05)

Dependencies: WP02, WP03.

## MVP

WP01 + WP02 + WP05 give a live site with the `.github` pages. WP03 adds the hub, which is the newcomer's main path, so it ships in the same PR.
