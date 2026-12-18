# Implementation Plan: Open Kitty organisation website

**Branch**: `kitty/mission-org-website-01MA4152` | **Date**: 2026-12-18 | **Spec**: [spec.md](./spec.md)

## Summary

This is a doc-kitty (Astro + Starlight) site at the root of `open-kitty.github.io`. A build-time assembly step checks out `open-kitty/.github` read-only. It then pulls the README and the `foundation/` pages into a generated docs tree, adding doc-kitty frontmatter and rewriting links. It merges them with the pages authored in the site repository and turns the YAML catalogue into hub data and small images. A site-local `/ecosystem/` page renders the catalogue with doc-kitty's hub styles. GitHub Actions builds the site and deploys it to Pages.

## Technical Context

**Language/Version**: Node ≥ 22.22 (the toolkit's engines floor), ES modules, Astro 7.4, Starlight 0.42.6
**Primary Dependencies**: `@open-kitty/doc-toolkit@0.8.3` (GitHub Packages, the same pin as Wayfinder), `yaml`, `sharp` (image resizing)
**Storage**: none. The inputs are files: the `.github` checkout and the site's `content/`.
**Testing**: `node --test` for the assembly and catalogue validation; the toolkit gates `dockitty-validate-frontmatter`, `dockitty-check-links` and `dockitty-assert-no-broken-links`; a reserved-path check (C-003)
**Target Platform**: GitHub Pages, as the organisation site (root base `''`)
**Project Type**: a single static site
**Performance Goals**: hub images ≤ 100 KB each (NFR-001); CI build < 10 min (NFR-004)
**Constraints**: C-001 to C-006 of the spec; no cross-repository write token
**Scale/Scope**: about 8 pages and 6 catalogue entries

The decisions taken here:

- **Assembly instead of a second loader.** The docs loader reads a single `docsDir`. A script (`scripts/assemble.mjs`) writes `.build/docs/` from two inputs. The first is the site-authored tree `content/`, which follows doc-kitty conventions. The second is a manifest of pages pulled from `.github`, given as source file → route plus frontmatter. This satisfies "pull them in if able, otherwise reformat": the body text stays the `.github` text, and only frontmatter and links are adapted.
- **Link rewriting.** A relative link between pulled-in files (`CREED.md`, `../README.md`) becomes the site route. Any other relative link into `.github` becomes its `github.com/open-kitty/.github/blob/main/...` URL, so nothing breaks.
- **Hub as a StarlightPage route** (`src/pages/ecosystem.astro`), following the toolkit's own `paged-hub.astro` pattern. It imports `@open-kitty/doc-toolkit/styles/hub.css` and adds a few site-local rules for the image. The data comes from `.build/ecosystem.json`, written by the assembly step after validation.
- **Hand-written sidebar.** The site has fewer than ten pages and the hub is not a docs entry, so the sidebar is written by hand, as Wayfinder does.
- **Catalogue location.** `open-kitty/.github` holds `ecosystem.yaml` at its root, and the entries reference the existing `assets/repositories/<repo>/...png` cards. This needs a small companion PR in `.github`. Until it merges, the site build reads a `--catalogue` override, used only for local and PR builds.
- **Freshness.** The workflow runs on push to `main`, on `workflow_dispatch`, and on a daily schedule, so `.github` edits reach the site without any cross-repository trigger token (C-002).

## Charter Check

The repository has no charter (`charter context` reports `missing`), so there are no gates to evaluate. The orientation's standing rules apply: purpose before proxy, write by reference, Operator confirmation for outward actions.

## Project Structure

### Documentation (this mission)

```
kitty-specs/org-website-01MA4152/
├── spec.md
├── plan.md
├── checklists/requirements.md
└── tasks/
```

### Source Code (repository root)

```
.npmrc                       # @open-kitty scope → GitHub Packages (no secret)
package.json / package-lock.json
astro.config.mjs             # site '', base '', docsDir '.build/docs', sidebar
src/
  content.config.ts          # docs loader on .build/docs
  pages/ecosystem.astro      # the catalogue hub (site-local)
  pages/rss.xml.ts, llms.txt.ts, api/index.json.ts
  styles/ecosystem.css       # card image rules on top of hub.css
content/                     # site-authored pages (doc-kitty convention)
  ways-of-working.md, foundations.md, acknowledgements.md
scripts/
  assemble.mjs               # .github + content → .build/docs, ecosystem.json, images
  pages.manifest.mjs         # which .github files are pulled in, as what
  check-reserved-paths.mjs   # C-003
  *.test.mjs
.github/workflows/site.yml   # build, gates, deploy to Pages
```

**Structure Decision**: a single Astro project at the repository root. Generated material lives in `.build/` and `public/ecosystem/`, and both are gitignored.

## Implementation Concern Map

### IC-01 --- Site scaffold and toolkit wiring

- **Purpose**: a buildable doc-kitty site at the domain root with the standard discovery surfaces.
- **Relevant requirements**: FR-001, FR-002, NFR-003
- **Affected surfaces**: `package.json`, `.npmrc`, `astro.config.mjs`, `src/content.config.ts`, `src/pages/*.ts`
- **Sequencing/depends-on**: none
- **Risks**: base `''` at the root (the doc-kitty guide warns about `//` redirect targets); the drift between toolkit pins in the ecosystem

### IC-02 --- Content assembly from `.github`

- **Purpose**: pull in the README, CREED, GOVERNANCE and HISTORY with frontmatter and rewritten links, merged with the site-authored pages.
- **Relevant requirements**: FR-003, FR-004, FR-005
- **Affected surfaces**: `scripts/assemble.mjs`, `scripts/pages.manifest.mjs`, tests
- **Sequencing/depends-on**: IC-01
- **Risks**: HTML `<img>` in the README; a heading-level clash with the Starlight title; links to files that are not pulled in

### IC-03 --- Ecosystem catalogue and hub

- **Purpose**: a validated YAML catalogue in `.github`, rendered as image cards with GitHub and docs links.
- **Relevant requirements**: FR-009, FR-010, FR-011, NFR-001, NFR-002
- **Affected surfaces**: `.github/ecosystem.yaml` (companion PR), `scripts/assemble.mjs` (catalogue part), `src/pages/ecosystem.astro`, `src/styles/ecosystem.css`
- **Sequencing/depends-on**: IC-01
- **Risks**: the hub card is one card-wide link, and two links per card means nested anchors, so the markup must use sibling links; image weight

### IC-04 --- Site-authored pages

- **Purpose**: the ways of working, foundations and acknowledgements pages, written by reference, drafted for the Operator's approval.
- **Relevant requirements**: FR-006, FR-007, FR-008, C-005, C-006
- **Affected surfaces**: `content/*.md`
- **Sequencing/depends-on**: IC-01
- **Risks**: the Operator owns the wording; the contributor list needs dedup and his approval

### IC-05 --- Build, gates and deployment

- **Purpose**: CI that checks out `.github`, builds, runs the gates and deploys to Pages, without breaking the `/<repo>/` sites.
- **Relevant requirements**: FR-012, C-002, C-003, NFR-004, SC-003
- **Affected surfaces**: `.github/workflows/site.yml`, `scripts/check-reserved-paths.mjs`
- **Sequencing/depends-on**: IC-01, IC-02, IC-03
- **Risks**: Pages must be enabled by an owner; the toolkit install with `GITHUB_TOKEN` is not verified for this repository (PAT fallback)
