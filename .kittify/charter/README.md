# The Charter activation of this repository

For contributors who want the same guidance on their own machine, for themselves or for their AI agents.

[Charter](https://github.com/open-kitty/spec-kitty-charter) is a service that answers which guidance applies to a piece of work. An **activation** is the set of guidance a repository has chosen. Ours is called `open-kitty-github-io`, because an activation's name cannot hold a dot. It is kept in [`open-kitty-github-io.json`](open-kitty-github-io.json), and Stijn Dejongh ratified it on 1 January 2027.

You don't need Charter to contribute. Without it, follow the [README](../../README.md) and the [contributing guide](https://open-kitty.github.io/contributing/).

## What it holds

Made with Charter 0.3.0 and [Open Packs](https://github.com/open-kitty/open-packs) 0.8.1.

| Pack | What we chose from it |
| --- | --- |
| `foundation`, through `general-purpose` | Record decisions, stick to the specification, keep changes small, run the tests, update documentation in the same change, use pull requests, handle credentials and dependencies safely, put purpose before proxy, orient on entering work |
| `writing`, through `general-purpose` | Write for a named audience, plain language, AI writing tells, accessibility, professional communications, publication authority |
| `spec-kitty-internal` | Align with Wayfinder, pull request delivery. The pack also puts two rules of its own in force: its documentation conventions, and no full runs of heavy test suites during Missions |
| `javascript` | HTML and CSS conventions, supply-chain safety |

It also selects agent profiles for writing, design, front-end work and review, and the mission types `documentation`, `plan`, `research` and `software-dev`.

Left out on purpose:

- **Kitty Variation and Common Docs:** they expect a `docs/` folder. This site builds from `content/` and [open-kitty/.github](https://github.com/open-kitty/.github).
- **The documentation freshness schedule:** it asks for planned reviews of every page.
- **Readable and Consistent Pull Requests (`DIRECTIVE_046`):** it asks for an independent review of every pull request an agent prepares.

## Set it up on your machine

You need a running Charter 0.3.x service and a token that may write to it. Follow [Run the service](https://open-kitty.github.io/spec-kitty-charter/guides/run-the-service/) up to **Give it the Open Packs foundation packs**, with two differences:

- Use Open Packs 0.8.1: set `op_v=0.8.1` where that page looks up the latest release.
- This activation needs more packs than `general-purpose`. Where that page writes `downloads/packs.txt`, use this command instead. It lists our three packs and everything they build on, in the order Charter needs them:

  ```bash
  jq -r '(.packs | map({(.name): [.depends_on[].name]}) | add) as $deps
    | def closure($n): ($deps[$n][] | closure(.)), $n;
    reduce (("general-purpose", "javascript", "spec-kitty-internal") | closure(.)) as $p
      ([]; if index($p) then . else . + [$p] end) | .[]' \
    downloads/index.json > downloads/packs.txt
  ```

Then create the activation. Run this in the terminal where that page set `auth` and `api`, with `repo` set to your clone of this repository:

```bash
curl -sS -X PUT -H "$auth" -H 'If-None-Match: *' -H 'Content-Type: application/json' \
  --data-binary "@$repo/.kittify/charter/open-kitty-github-io.json" \
  -o /dev/null -w '%{http_code}\n' "$api/activations/open-kitty-github-io"
```

`201` means it was created. `412` means you already have an activation with this name, and nothing was changed: [update it](#change-it) instead.

## Check and use it

Ask what applies to writing a page:

```bash
curl -sS -H "$auth" "$api/activations/open-kitty-github-io/mission-types/documentation/actions/generate/context" \
  | jq -r '.artifacts[] | "\(.kind) \(.artifactId)"'
```

The list includes `plain-language`, `docs-accessibility` and `DIRECTIVE_047`. Agents can ask the same over MCP: name the activation `open-kitty-github-io`.

Spec Kitty itself is not connected to Charter here. Connecting it means committing a `charter-service.json`, and Missions could then only be created with a running Charter service. That is a separate decision.

## Change it

Propose the change to `open-kitty-github-io.json` in a pull request and say why. Keep each list sorted, capitals before small letters, because the service stores it that way. A maintainer ratifies the change by merging it.

Merging does not update anyone's service. After a change, update yours:

1. Pull the change. If this page now names an extra pack, register it first. If it names another Open Packs release, follow [Move to another Open Packs release](#move-to-another-open-packs-release) instead of the steps below.
2. Compare what your service holds with the file. Use a terminal where `auth`, `api` and `repo` are set as before:

   ```bash
   file="$repo/.kittify/charter/open-kitty-github-io.json"
   curl -fsS -D current.txt -H "$auth" "$api/activations/open-kitty-github-io" -o current.json \
     && diff <(jq -S '.config' current.json) <(jq -S . "$file")
   ```

   No output means you are up to date. The update removes an item you see only after `<`, including anything you added for yourself. An item you see after both `<` and `>` stays: only the comma behind it changed.

3. Send the file:

   ```bash
   rev=$(tr -d '\r' < current.txt | awk -F': ' 'tolower($1)=="etag" {print $2}')
   curl -sS -X PUT -H "$auth" -H "If-Match: $rev" -H 'Content-Type: application/json' \
     --data-binary "@$file" -o answer.json -w '%{http_code}\n' \
     "$api/activations/open-kitty-github-io"
   ```

   `200` means it was replaced. `412` means your activation or its packs changed since step 2, so go back to step 2. `422` means the service refused the file, often because a pack is missing: `jq . answer.json` says why. After `412` or `422`, your activation is as it was.

4. After a `200`, check that nothing was left out:

   ```bash
   jq '{dropped, droppedPins}' answer.json
   ```

   Both should be `null`. If not, your packs are not the ones this page names.

### Move to another Open Packs release

Charter refuses to register a new Open Packs release over the old one, because the packs require each other's exact version. Set the new release up beside the old one:

1. Save any other activation you want to keep: `jq -S '.config'` on its `GET` answer gives the file to send again.
2. Stop the service. Start it again with registration on, but give `--configRootLocation` a new, empty directory. You can keep your token and port.
3. Follow [Set it up on your machine](#set-it-up-on-your-machine) again with the new release, from the packs on. Then create any activation you saved.

The old directory is unchanged, so you can go back by starting the service on it again.

Charter's guide [Share an activation with contributors](https://github.com/open-kitty/spec-kitty-charter/blob/main/docs/guides/share-an-activation.md) explains each of these steps.

`activation.yaml` in this folder is a leftover from Spec Kitty before 4.0. Nothing reads it.
