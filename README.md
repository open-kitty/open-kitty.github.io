# open-kitty.github.io

<img src=".github/assets/readme-banner.png" alt="A group of cats warmly welcome a newcomer to an illuminated guildhall workshop, with the title Open Kitty and the Open Kitty shield." width="100%">

Public docsite and entrypoint for the Open Kitty Organization, containing references to the technical ecosystem, and an organizational description: **<https://open-kitty.github.io/>**.

The site is built with [Doc Kitty](https://github.com/open-kitty/doc-kitty) (`@open-kitty/doc-toolkit`, Astro + Starlight).

## Where the content lives

| Content | Lives in | On the site |
| --- | --- | --- |
| Purpose and mission (`README.md`), creed, governance, history (`foundation/`) | [open-kitty/.github](https://github.com/open-kitty/.github) | `/`, `/values/`, `/governance/`, `/history/`: pulled in at build time; only frontmatter and links are adapted |
| Ecosystem catalogue (`ecosystem.yaml`) and repository images (`assets/repositories/`) | [open-kitty/.github](https://github.com/open-kitty/.github) | `/ecosystem/` |
| Ways of working, foundations, acknowledgements | [`content/`](content/) in this repository | `/ways-of-working/`, `/foundations/`, `/acknowledgements/` |

To change the foundational pages or the list of repositories, edit open-kitty/.github. A pulled page's summary (the description in the band under its title, except on the homepage, whose lead says it; and its metadata) is the `description` in a frontmatter block at the top of the page in .github, when it has one; otherwise the site's fallback in [`scripts/pages.manifest.mjs`](scripts/pages.manifest.mjs) is used. The site's share image is the approved social preview in .github (`assets/repositories/open-kitty.github.io/`), which the assembly sizes for the share card. The site picks the change up on its next build: daily, on every push to `main`, or through **Actions → Site → Run workflow**.

Pages marked `doc_status: draft` are not published: the workflow sets `DK_PUBLISH_DRAFTS: 'off'`. A page goes live when its wording is approved and it is marked `doc_status: active`. If the hand-written sidebar (`src/navigation.mjs`) links a draft page, the build fails; add the sidebar entry when the page is approved. For a local preview that includes drafts, run the build with `DK_PUBLISH_DRAFTS=on`.

The committed Spec Kitty files (`.kittify/`, `.claude/`, `kitty-specs/`) are the record of how this site was built with Spec Kitty. They hold no credentials and no machine-specific settings: the host-derived `node_id` and `build_id` and the generating machine's `environment` block are left out (see open-kitty/spec-kitty#7907). Spec Kitty regenerates them locally if it needs them; do not commit them.

This repository has chosen a set of guidance, served by [Charter](https://github.com/open-kitty/spec-kitty-charter), for writing and building the site. [`.kittify/charter/README.md`](.kittify/charter/README.md) says what it holds and how to set it up on your machine. Using it is optional.

### Add a repository to the ecosystem page

Add an entry to `ecosystem.yaml` in open-kitty/.github:

```yaml
  - id: my-repo                     # kebab-case, unique
    name: My Repo
    description: >-                 # up to 300 characters
      What it is for, in one or two sentences.
    image: assets/repositories/my-repo/my-repo-social-preview.png   # a path in open-kitty/.github
    image_alt: What the image shows.
    github: https://github.com/open-kitty/my-repo
    docs: https://open-kitty.github.io/my-repo/                     # optional
    status: incubating              # optional: incubating or preserved-research
```

Leave `status` out for the principal repositories: they form the page's main grid. An `incubating` or `preserved-research` repository is shown in its own section, under the text that says where it stands, and its card names the status.

The build validates every entry. A missing field, a malformed URL or a missing image fails it with a message naming the entry. The image is resized to a WebP of at most 100 KB.

## Where page comments go

Published pages end with a comments block (Doc Kitty page comments, ADR-0094): a giscus thread in this repository's Discussions, the org hub. The site default, in `astro.config.mjs` under `feedback.comments`, sends a page's comments to **Page comments**, under the term `open-kitty.github.io:<slug>`.

Pages about how we govern ourselves and what we stand for send theirs to **Governance** instead. That routing is configured in one place, [`scripts/discussion-routes.mjs`](scripts/discussion-routes.mjs): the assembly writes it into the page's frontmatter as Doc Kitty's per-page override, for pages pulled from open-kitty/.github and for pages in `content/` alike, and adds a **Discussing this page** section at the end of each routed page: a link to the category (its name and address come only from that file), then a note that the comments are public and that a discussion does not change the page or its commitments. On the code of conduct, the warning not to raise an incident in a discussion comes first. A page in `content/` does not set `feedback` itself; the build refuses one that does.

- **Route another page:** add its target path to `pageRoutes`.
- **Add a category:** add it to `categories`, with its node id from [giscus.app](https://giscus.app) (enter the repository and the category; copy `data-category-id`).
- **Keep a thread when a page moves or changes category:** the term is the page's slug, so a moved or re-routed page would get a new thread. Pin the old one by number: `number` in its `pageRoutes` entry for a routed page, or `feedback: { comments: { number: N } }` in the frontmatter of a page in `content/` that is not routed. The number is the last part of the discussion's address.

The community page's own thread, [discussion #18](https://github.com/orgs/open-kitty/discussions/18), stays in Page comments.

## Build locally

The toolkit is published on GitHub Packages, which needs a token with `read:packages` even for public packages. Put the token in your user-level `~/.npmrc`, not in the project's `.npmrc`:

```ini
//npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}
```

```sh
git clone https://github.com/open-kitty/.github .github-content    # the content (gitignored)
pnpm install --frozen-lockfile
pnpm run assemble       # reads .github-content/ (content and ecosystem.yaml)
pnpm run validate       # frontmatter and links in the assembled tree
pnpm run dev            # or: pnpm run build && pnpm run preview
pnpm test               # unit tests for the assembly and the catalogue
pnpm run check:a11y     # axe on the built site, light and dark (needs a Playwright Chromium)
```

`pnpm run check:a11y` uses Playwright's Chromium (`pnpm exec playwright install chromium`); set `CHROMIUM_PATH` to use another Chromium.

## Look and layout

The site's theme (`src/theme.mjs`) layers on the Open Kitty theme from `@open-kitty/design`: it adds the share image, the site stylesheet (`src/styles/site.css`) and the band under the page title (`src/components/SiteMetadataBand.astro`). The homepage layout (the organisation card beside the lead, the invitations as actions, a quieter band) applies to the site root, found from the page's path, never from a page name.

Reading pages use Open Kitty Design's reading column (48rem, with 18px text on wide screens). The homepage and the ecosystem catalogue keep Doc Kitty's full 60rem column and 16px text, so the organisation card sits beside the lead and the catalogue shows several cards in a row (`src/styles/site.css`, `src/styles/ecosystem.css`).

### Chapter art behind a page title

A page can open with chapter art behind its title (Doc Kitty's `title_backdrop`, ADR-0097). It is opt-in, page by page, and the choice lives in this site:

- **The site default:** `title_backdrop: true` shows `art/chapters/default-header.png`, set as `assets.titleBackdrop` in `src/theme.mjs`.
- **A page's own art:** `title_backdrop: { src: ./chapter-art/<file>.png, position: right center }`. The assembly copies the images in `art/chapters/` to `chapter-art/` in the docs tree, so `src` is relative to the page there. `position` is a CSS `object-position`, used when the art is cropped.
- **Where to set it:** in the frontmatter of a page in `content/`; for a page pulled from open-kitty/.github, in its `frontmatter` entry in `scripts/pages.manifest.mjs`, never in .github.
- **Today:** page art on governance and ways of working; the default on foundations and the creed (the compass rose, what we orient by); every other page is plain. A page sets `hero_image` or `title_backdrop`, not both.

The art is decorative (`alt=""`), never the share image, and hidden in print. Only Astro's optimised WebP derivatives are served; the masters in `art/chapters/` are not published. A missing image only warns at build time, so the unit tests check that every selected file exists.

### Stacked tables on narrow screens

A descriptive table (one row per item: a label, then what it means) can stack its rows into labelled blocks on a narrow screen. Put this comment on the line before the table (ADR-0098):

```md
<!-- dk-table: stack -->
| Category | Use it for |
| --- | --- |
```

Leave comparison tables unmarked: they stay in a scrollable region. Today the tables on ways of working and community are marked. Tables in the pages pulled from open-kitty/.github are not, because the marker would have to go in the .github source.

## Deployment

`.github/workflows/site.yml` builds every pull request and deploys `main` to GitHub Pages. An organisation owner sets **Settings → Pages → Source** to **GitHub Actions** once.

The project sites under `https://open-kitty.github.io/<repository>/` are deployed by their own repositories and are unaffected. `scripts/check-reserved-paths.mjs` fails the build if this site would publish a path that shadows one of them.

## Planning

This site was built as the Spec Kitty mission `org-website-01MA4152`; see [`kitty-specs/`](kitty-specs/).

## Chapter art

The chapter-header masters in [`art/chapters/`](art/chapters/) (governance, ways of working and the default) are by Stijn Dejongh, generated with OpenAI image tools, for Operation Open Door: © the Open Kitty contributors, all rights reserved, and not covered by this repository's licence. Compressed or cropped derivatives for the site are allowed; do not redraw, regenerate, recolour or stretch them. See [`art/chapters/README.md`](art/chapters/README.md).

## Banner

The banner at the top of this README (`.github/assets/readme-banner.png`) is by Stijn Dejongh, generated with OpenAI image tools: © the Open Kitty contributors, all rights reserved, and not covered by this repository's licence. The shield in it is the Open Kitty shield, by the Open Kitty contributors, CC BY 4.0; the licence covers the artwork, not the Open Kitty name or mark, and does not permit implying affiliation or endorsement (see [the artwork index](https://github.com/open-kitty/.github/blob/main/assets/README.md)). The reference copy is in [open-kitty/.github](https://github.com/open-kitty/.github/tree/main/assets/repositories/open-kitty.github.io).
