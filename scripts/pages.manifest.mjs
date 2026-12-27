// @ts-check
/*
 * The pages this site pulls in from open-kitty/.github, and what each becomes.
 *
 * The body text stays the .github text: scripts/assemble.mjs adds doc-kitty
 * frontmatter, drops the leading H1 (the frame renders the title) and rewrites
 * links. To pull in another file, add one entry here.
 *
 * `target` is the path under the docs tree; `README.md` is the site root.
 */

/** @typedef {{ source: string, target: string, title: string, description: string, kind: string }} PulledPage */

/** @type {PulledPage[]} */
export const pulledPages = [
  {
    source: 'README.md',
    target: 'README.md',
    title: 'Open Kitty',
    description:
      'Open Kitty is an independent open-source initiative, organised around a non-profit purpose: make working life better.',
    kind: 'Hub',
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
];

/** The repository the pulled pages come from, for links to files that are not pulled in. */
export const SOURCE_REPO_BLOB = 'https://github.com/open-kitty/.github/blob/main/';
