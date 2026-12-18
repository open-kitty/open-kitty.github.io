# open-kitty.github.io

Public docsite and entrypoint for the Open Kitty Organization, containing references to the technical ecosystem, and an organizational description: **<https://open-kitty.github.io/>**.

The site is built with [Doc Kitty](https://github.com/open-kitty/doc-kitty) (`@open-kitty/doc-toolkit`, Astro + Starlight).

## Where the content lives

| Content | Lives in | On the site |
| --- | --- | --- |
| Purpose and mission (`README.md`), creed, governance, history (`foundation/`) | [open-kitty/.github](https://github.com/open-kitty/.github) | `/`, `/values/`, `/governance/`, `/history/`: pulled in at build time; only frontmatter and links are adapted |
| Ecosystem catalogue (`ecosystem.yaml`) and repository images (`assets/repositories/`) | [open-kitty/.github](https://github.com/open-kitty/.github) | `/ecosystem/` |
| Ways of working, foundations, acknowledgements | [`content/`](content/) in this repository | `/ways-of-working/`, `/foundations/`, `/acknowledgements/` |

To change the foundational pages or the list of repositories, edit open-kitty/.github. The site picks the change up on its next build: daily, on every push to `main`, or through **Actions → Site → Run workflow**.

Pages marked `doc_status: draft` are not published: the workflow sets `DK_PUBLISH_DRAFTS: 'off'`. A page goes live when its wording is approved and it is marked `doc_status: active`. If the hand-written sidebar (`src/navigation.mjs`) links a draft page, the build fails; add the sidebar entry when the page is approved. For a local preview that includes drafts, run the build with `DK_PUBLISH_DRAFTS=on`.

The committed Spec Kitty files (`.kittify/`, `.claude/`, `kitty-specs/`) are the record of how this site was built with Spec Kitty. They hold no credentials and no machine-specific settings: the host-derived `node_id` and `build_id` and the generating machine's `environment` block are left out (see open-kitty/spec-kitty#7907). Spec Kitty regenerates them locally if it needs them; do not commit them.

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
```

The build validates every entry. A missing field, a malformed URL or a missing image fails it with a message naming the entry. The image is resized to a WebP of at most 100 KB.

## Build locally

The toolkit is published on GitHub Packages, which needs a token with `read:packages` even for public packages. Put the token in your user-level `~/.npmrc`, not in the project's `.npmrc`:

```ini
//npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}
```

```sh
git clone https://github.com/open-kitty/.github .github-content    # the content (gitignored)
npm ci
npm run assemble        # reads .github-content/ (content and ecosystem.yaml)
npm run validate        # frontmatter and links in the assembled tree
npm run dev             # or: npm run build && npm run preview
npm test                # unit tests for the assembly and the catalogue
```

## Deployment

`.github/workflows/site.yml` builds every pull request and deploys `main` to GitHub Pages. An organisation owner sets **Settings → Pages → Source** to **GitHub Actions** once.

The project sites under `https://open-kitty.github.io/<repository>/` are deployed by their own repositories and are unaffected. `scripts/check-reserved-paths.mjs` fails the build if this site would publish a path that shadows one of them.

## Planning

This site was built as the Spec Kitty mission `org-website-01MA4152`; see [`kitty-specs/`](kitty-specs/).
