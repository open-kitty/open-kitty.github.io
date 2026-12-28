// @ts-check
/*
 * The pages this site pulls in from open-kitty/.github, and what each becomes.
 *
 * The body text stays the .github text: scripts/assemble.mjs adds doc-kitty
 * frontmatter, drops the leading H1 (the frame renders the title) and rewrites
 * links. To pull in another file, add one entry here.
 *
 * `description` is the fallback for the band under the title and the page's
 * metadata. A page in .github may set its own in a leading frontmatter block
 * (`description: ...`), which then wins, so a page's summary changes with the page,
 * through .github.
 *
 * `target` is the path under the docs tree; `README.md` is the site root.
 */

/**
 * `frontmatter` holds any further page-level frontmatter the site selects for a
 * pulled page (for example Starlight's `tableOfContents`).
 *
 * @typedef {{
 *   source: string,
 *   target: string,
 *   title: string,
 *   description: string,
 *   kind: string,
 *   frontmatter?: Record<string, string | boolean>,
 * }} PulledPage
 */

/** @type {PulledPage[]} */
export const pulledPages = [
  {
    source: 'README.md',
    target: 'README.md',
    title: 'Open Kitty',
    description:
      'Open Kitty is an independent open-source initiative, organised around a non-profit purpose: make working life better.',
    kind: 'Hub',
    // The homepage's lead and invitations are its own navigation: no "On this page".
    frontmatter: { tableOfContents: false },
  },
  {
    source: 'foundation/CREED.md',
    target: 'values.md',
    title: 'Our creed',
    description: 'The principles we want to bring to our work and our community: commitments to reason with, not a checklist.',
    kind: 'Explanation',
  },
  {
    source: 'foundation/GOVERNANCE.md',
    target: 'governance.md',
    title: 'How we govern ourselves',
    description: 'Open Kitty commits to practising Sociocracy 3.0 as the foundation for how we govern and organise our community.',
    kind: 'Explanation',
  },
  {
    source: 'foundation/HISTORY.md',
    target: 'history.md',
    title: 'Our history and lineage',
    description: 'Open Kitty is a continuation, not a clean slate: where we came from, what we learnt, and the move to Open Kitty.',
    kind: 'Explanation',
  },
  {
    source: 'CODE_OF_CONDUCT.md',
    target: 'code-of-conduct.md',
    title: 'Code of Conduct',
    description: 'What we expect of everyone who takes part in Open Kitty, what counts as harassment, and how to report it.',
    kind: 'Reference',
  },
  {
    source: 'CONTRIBUTING.md',
    target: 'contributing.md',
    title: 'Contributing to Open Kitty',
    description:
      'How to take part: where questions, issues and pull requests belong, AI-assisted work, rights and provenance, and signing off under the DCO.',
    kind: 'How-To',
  },
  {
    source: 'SUPPORT.md',
    target: 'support.md',
    title: 'Getting help',
    description: 'Where to ask a question, share an idea, report a defect, or raise a security, conduct or accessibility concern.',
    kind: 'Reference',
  },
  {
    source: 'SECURITY.md',
    target: 'security.md',
    title: 'Security policy',
    description: 'How to report a vulnerability in an Open Kitty project privately, what to include, what to expect, and what is in scope.',
    kind: 'Reference',
  },
  {
    source: 'ACCESSIBILITY.md',
    target: 'accessibility.md',
    title: 'Accessibility',
    description: 'What we aim for and check, the limitations we know of, and how to tell us about a barrier. We claim no conformance.',
    kind: 'Reference',
  },
];

/** The repository the pulled pages come from, for links to files that are not pulled in. */
export const SOURCE_REPO_BLOB = 'https://github.com/open-kitty/.github/blob/main/';
