# Mission Specification: Open Kitty organisation website

**Mission Branch**: `kitty/mission-org-website-01MA4152` (lands on `mission/org-website`)  
**Created**: 2026-12-18  
**Status**: Draft  
**Input**: The Operator's commissioning brief (relayed by the Root Dispatcher of Operation Cloud Kitty) and his answers to four Decision Moments of 2026-12-18.

## Intent Summary

- **Primary actor**: a person coming into the Open Kitty ecosystem for the first time.
- **Trigger**: they arrive at `https://open-kitty.github.io/`, which today returns 404.
- **Outcome**: on one site they learn what Open Kitty is and why it exists. The site also shows what it values, how it works, what it stands on, and whom it thanks. From one overview they reach every repository in the ecosystem, both its GitHub page and its documentation site.
- **Invariant**: the organisation's foundational guidance stays in `open-kitty/.github`, and the repository catalogue lives there too. The project sites already served under `open-kitty.github.io/<repo>/` keep working.
- **Boundary**: the Operator owns the content and wording of the values and philosophy. This mission drafts from existing material and brings the drafts back to him for approval. The site is built with doc-kitty. A general catalogue capability for doc-kitty itself is out of scope.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Find my way into the ecosystem (Priority: P1)

A newcomer opens the organisation root. They see the organisation's purpose and motto, and from there an overview of the ecosystem's repositories. Each repository has a picture, a short description, a link to its GitHub repository and a link to its documentation site.

**Why this priority**: simplifying discovery for newcomers is the stated reason for the site.

**Independent Test**: open the root URL, follow the link to the overview, and check that every listed repository shows an image, a description and two working links.

**Acceptance Scenarios**:

1. **Given** the site is deployed, **When** a visitor opens `https://open-kitty.github.io/`, **Then** they see the Open Kitty landing page and not a 404.
2. **Given** the overview page, **When** the visitor looks at any listed repository, **Then** it shows the repository's name, image, description, a GitHub link and a documentation link.
3. **Given** a repository entry is added to the catalogue in `.github`, **When** the site is next built, **Then** the overview lists it without any change to the site repository.

---

### User Story 2 - Understand who we are and how we work (Priority: P1)

A visitor reads about the organisation's purpose, values, ways of working and philosophical foundations.

**Why this priority**: the Operator asked for these pages explicitly.

**Independent Test**: from the landing page, navigate to each of the values, ways of working and foundations pages, and check their content against the `.github` sources and the authoritative references.

**Acceptance Scenarios**:

1. **Given** the site, **When** a visitor opens the values page, **Then** it carries the creed from `.github` (pulled in, or reformatted to doc-kitty conventions).
2. **Given** the ways-of-working page, **When** a visitor reads it, **Then** it points to the authoritative sources (Wayfinder and OCDD, Open Packs, the governance foundation and S3) rather than retyping them.

---

### User Story 3 - Know where we come from (Priority: P2)

A visitor learns the organisation's history and sees the initiatives, organisations and people it thanks.

**Why this priority**: the Operator wants predecessors and contributors credited, and the history told.

**Independent Test**: open the acknowledgements page and check every named credit against its source.

**Acceptance Scenarios**:

1. **Given** the acknowledgements page, **When** a visitor reads it, **Then** it names GitHub's Spec Kit, Priivacy.ai and Robert Douglass for the original Spec Kitty, and Stijn Dejongh for the doctrine foundations through the agent-augmented development quickstart. It names the members of the former spec-kitty GitHub organisation individually, and thanks the Spec Kitty / Open Kitty community contributors as a whole, linking each ecosystem repository's contributors page.
2. **Given** any credit on the page, **When** it is checked, **Then** it traces to a cited source, and no email address appears.

### Edge Cases

- A repository with no documentation site: its entry shows the GitHub link and gives no docs link. It never shows a dead link.
- A catalogue entry whose image is missing or unreadable: the build fails and names the entry. It does not publish a broken image.
- `.github` changes after a deploy: the site picks up the change on its next build, either by schedule or by a manual run.
- The root site and the project sites share one domain: the root site must not publish paths that shadow a project site (`/spec-kitty/`, `/wayfinder/`, and so on).

## Requirements *(mandatory)*

### Functional Requirements

| ID | Requirement | Status | Delivery | No-op passable? |
|----|-------------|--------|----------|-----------------|
| FR-001 | The site is served at the organisation root `https://open-kitty.github.io/` and opens on a landing page with the organisation's purpose, mission and motto. | Proposed | [build] | no |
| FR-002 | The site is built with the doc-kitty toolkit, following its consumer conventions, and publishes doc-kitty's standard discovery surfaces (sitemap, RSS, llms.txt, agent index). | Proposed | [build] | no |
| FR-003 | At build time the site reads the content it reuses from `open-kitty/.github`: the README, `foundation/`, the catalogue and the repository images. Nothing from these sources is committed into the site repository. | Proposed | [build] | no |
| FR-004 | A values page presents the creed, pulled in from `.github/foundation/CREED.md`. Where it cannot be pulled in as is, it is reformatted to doc-kitty conventions. | Proposed | [build] | no |
| FR-005 | Governance and history pages present `.github/foundation/GOVERNANCE.md` and `HISTORY.md` in the same way as FR-004. | Proposed | [build] | no |
| FR-006 | A ways-of-working page, authored in the site repository, introduces how Open Kitty works and links to the authoritative sources (Wayfinder and OCDD, Open Packs, the governance foundation, S3) without retyping them. | Proposed | [build] | no |
| FR-007 | A philosophical-foundations page, authored in the site repository, introduces the ideas Open Kitty stands on (purpose before procedure, human in charge, OCDD's intent, expectations and execution, S3), each linked to its source. | Proposed | [build] | no |
| FR-008 | An acknowledgements page, authored in the site repository, credits the predecessors and contributors named in Story 3, each traced to a source. The Operator approves the full list before it is published. | Proposed | [build] | no |
| FR-009 | An ecosystem hub page lists each repository from a YAML catalogue kept in `open-kitty/.github`. For each repository it shows the name, an image, a description, a GitHub link and, where present, a documentation-site link. | Proposed | [build] | no |
| FR-010 | The catalogue is validated at build time. A missing required field, an unreadable image or a malformed URL fails the build with a message that names the entry. | Proposed | [build] | no |
| FR-011 | The hub reuses doc-kitty's hub card styling so that it matches the rest of a doc-kitty site. | Proposed | [build] | no |
| FR-012 | The site deploys to GitHub Pages from `main`, and it can be rebuilt by hand or on a schedule so that it picks up changes in `.github`. | Proposed | [build] | no |

### Non-Functional Requirements

| ID | Requirement | Status |
|----|-------------|--------|
| NFR-001 | Each repository image served on the hub page weighs at most 100 KB; the full-size social cards (up to 1 MB each) are not served there. | Proposed |
| NFR-002 | Every page passes doc-kitty's accessibility expectation (WCAG 2.2 AA). Every hub image has non-empty alt text. | Proposed |
| NFR-003 | The built site has zero broken internal links, measured by doc-kitty's built-link check. | Proposed |
| NFR-004 | A clean CI build, from checkout to a deployable artefact, completes in under 10 minutes. | Proposed |

### Constraints

| ID | Constraint | Status |
|----|------------|--------|
| C-001 | Content authority: foundational guidance and the catalogue stay in `open-kitty/.github`. The new pages (ways of working, foundations, acknowledgements) live in the site repository. | Accepted |
| C-002 | No cross-repository deploy token: the build reads the public `.github` repository with the workflow's own token, and the site deploys only itself. | Accepted |
| C-003 | Project sites under `/<repo>/` (for example `/spec-kitty/simple/`) must keep working. The root site never publishes a top-level path named after an organisation repository. | Accepted |
| C-004 | The catalogue component is site-local. Proposing it upstream to doc-kitty is a separate unit of work and needs the Operator's go-ahead first. | Accepted |
| C-005 | The Operator owns the wording of the values and philosophy. Drafts go back to him. Every push, PR, setting change (including enabling Pages) and merge needs his confirmation in this session. | Accepted |
| C-006 | Credits name people by name or GitHub login only, never by email address. | Accepted |

## Success Criteria *(mandatory)*

- SC-001: A first-time visitor gets from the root URL to any ecosystem repository's documentation site in at most two clicks. --- [build] · no-op passable: no
- SC-002: All six current ecosystem repositories (Spec Kitty, Wayfinder, Charter, Open Packs, Events, Doc Kitty) appear on the hub with image, description and both links. --- [build] · no-op passable: no
- SC-003: After the root site is deployed, the six project sites and the `/spec-kitty/simple/` package index still answer successfully. --- [ratchet] · no-op passable: yes (they answer today; the root deploy must not break them)
- SC-004: Every credit on the acknowledgements page cites a source, and the Operator has approved the list. --- [build] · no-op passable: no

## Key Entities

- **Catalogue entry**: one ecosystem repository. Its fields are an identifier, a display name, a short description, an image (a path inside `.github`), image alt text, a GitHub URL and an optional documentation URL.
- **Foundation page**: a Markdown document in `.github` (the README, CREED, GOVERNANCE, HISTORY) that the site presents.
- **Site page**: a page authored in the site repository: ways of working, foundations, acknowledgements, and the hub.

## Assumptions

- `open-kitty/.github` stays public, so the build can check it out with the workflow's own token.
- The toolkit installs in this repository's CI with `GITHUB_TOKEN` and `packages: read`. Open Packs' workflow records this as working, but doc-kitty's own record still lists it as unverified, so a `read:packages` PAT secret remains the fallback.
- The organisation owner enables Pages (source: GitHub Actions) on `open-kitty.github.io`, with the Operator's confirmation.
- Community contributors are credited through each repository's GitHub contributors page, not by name. The members of the former `spec-kitty` GitHub organisation, the only people named individually, come from the Operator: that list is not readable from this session.
- `open-kitty/open-kitty.github.io` uses the SHA-1 object format. It was recreated after Spec Kitty RC9 failed on SHA-256 (open-kitty/spec-kitty#8342).
