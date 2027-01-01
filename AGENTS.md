# Agents

This repository builds the Open Kitty organisation site. Start at [README.md](README.md): it says where each page's
content lives, and how to build and check the site.

## Entering work

On entering new work here, use Open Packs' foundation procedure
[`orient-on-entering-work`](https://github.com/open-kitty/open-packs/blob/v0.8.1/packs/foundation/procedures/orient-on-entering-work.procedure.yaml)
in proportion to the risk of the work; it is available guidance, not a gate.

## Guidance

This file and [README.md](README.md) come first. Where a Charter service is available, its activation for this
repository is `open-kitty-github-io`. Ask it for the step you are doing, such as `documentation`, `generate`, and read the
items that bear on the task. Items whose state is `active` there are rules; everything else is reference.
[.kittify/charter/README.md](.kittify/charter/README.md) says what the activation holds and how to set it up. Consulting
Charter needs no Mission and no Op. Without a service, carry on with the repository's own rules.

`spec-kitty` itself is not connected to Charter here, and since 4.0.0 it ships no Mission Type. To run a Mission,
first add one, as the [upgrade guide](https://open-kitty.github.io/spec-kitty/guides/how-to/installation/upgrade-to-4-0/) describes.

Before a decision that reaches other repositories, such as a contract they consume, read the intended
architecture in [open-kitty/wayfinder](https://github.com/open-kitty/wayfinder/blob/main/docs/README.md). Accepted ADRs there are
ratified, drafts are candidates, and research is evidence.

## Working here

- The foundational pages and the ecosystem catalogue live in
  [open-kitty/.github](https://github.com/open-kitty/.github). Change them there, not here.
- A page is published only when its wording is approved and it is marked `doc_status: active`. Do not mark a page
  `active` yourself unless you are told to.
- Do not commit the machine-specific values Spec Kitty writes to `.kittify/` (README.md, "Where the content lives").
