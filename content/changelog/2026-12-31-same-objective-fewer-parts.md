---
title: "Same objective, fewer parts in the way"
description: "December 2026 across Open Kitty: what we took apart, what you can use on its own today, what we have not proved, and where we go in 2027."
doc_status: active
updated: 2026-12-31T21:30:00Z
kind: Changelog
---

In December we took Spec Kitty apart. Governance and the record of what happened are now separate services that you can run yourself. Spec Kitty 4.0 has a much smaller core. The objective is still to help people and AI agents work together, with intent and expectations everyone can see. Its scope has grown.

This entry is for engineers who use our tools or are considering them.

## In short

- **Released in December:** [Spec Kitty 4.0.0](https://github.com/open-kitty/spec-kitty/releases/tag/v4.0.0), Charter 0.3.0, Events 13.0.0, Open Packs 0.8.1 and Doc Kitty 0.12.1.
- **Before you upgrade:** Spec Kitty 4.0 cannot continue a Mission, its unit of planned work, that you started in 3.2.7. Finish those first.
- **Independence:** Open Kitty is now an independent open-source community, committed to [governing itself](https://open-kitty.github.io/governance/) in the open.
- **Direction:** separate capabilities that you combine as you see fit. In the longer term, information that outlives the applications you trust with it, ours included.
- **Still to prove:** that the released parts work together for someone who did not build them.

## What we took apart, and why

### Governance had become friction

Spec Kitty carried its own rules, agent profiles and ways of working. Mechanisms meant to help people do the work had become work themselves. We removed them from the core ([#8393](https://github.com/open-kitty/spec-kitty/pull/8393)). [Charter](https://open-kitty.github.io/spec-kitty-charter/) now answers which guidance applies, and [Open Packs](https://github.com/open-kitty/open-packs) holds guidance you can reuse.

### Our checks were protecting the old design

Tests and gates pinned lifecycles, packages and file layouts that we had decided to leave behind. Every change had to satisfy checks written for the previous architecture. We retired many of them, with care and not without mistakes: two retirements dropped guarantees that nobody had listed, and a reviewer caught both.

### The command line was in the way

Useful capabilities could only be reached through one command-line tool. Charter and Events now run as services with published API contracts. We intend to do the same for the execution of work. That is a [design direction](https://open-kitty.github.io/wayfinder/design/), not something you can install.

### Agent harnesses do some things better

Agent harnesses, the tools that run AI agents, already start agents, manage their context and run them in parallel. We withdrew our own orchestration API ([#8578](https://github.com/open-kitty/spec-kitty/pull/8578)) and are narrowing the core to what it should answer for: carrying work through as its authors defined it, and landing the result safely.

## What stayed the same

Spec Kitty began by keeping specifications, plans and reviews in the repository, where every contributor could see them. The guidance work that became Charter began with a person holding the authority to approve. Both ideas are still here.

What grew is the scope. We started with coding agents and software. We now want the same approach to serve research, writing and other work too. What we gave up is the belief that one tool, with one built-in workflow, was the way to get there. Our [principal methodology](https://github.com/open-kitty/wayfinder/blob/main/docs/context/methodology.md) puts it in three lines:

> Be deliberate about intent.  
> Be explicit about expectations.  
> Be flexible about execution.

## What you can use on its own

Many platforms for agentic development ask you to adopt their environment, orchestration, memory and workflow together. We want each part to be worth using alone, next to what you already have.

<!-- dk-table: stack -->
| Part | What it does | On its own today |
| --- | --- | --- |
| [Charter](https://github.com/open-kitty/spec-kitty-charter) | Answers which guidance applies to a piece of work | Yes, once you run the service and load guidance into it. Your tools can [ask it without Spec Kitty](https://open-kitty.github.io/spec-kitty-charter/guides/consult-a-charter-without-a-mission/), over REST or MCP. |
| [Open Packs](https://github.com/open-kitty/open-packs) | Reusable guidance, agent profiles and workflows | Yes. The content is MIT-licensed: read it, adapt it, or load it into Charter. |
| [Doc Kitty](https://open-kitty.github.io/doc-kitty/) | Builds documentation sites for people and agents | Yes. It needs no AI and no other Open Kitty tool. |
| [Events](https://github.com/open-kitty/spec-kitty-events) | Records what happened and serves the history | In part. It does not consult Charter, but its records are built around Missions, Spec Kitty's units of planned work, and we know of no other tool writing to it yet. |
| [Spec Kitty](https://github.com/open-kitty/spec-kitty) | Carries a piece of work from intent to result | Yes. It downloads the Events services it needs. You supply a workflow, for example from Open Packs. Charter is optional: without it, work runs without governance. |

We are also experimenting with multi-harness consistency and with multi-layered interaction between people and agents. Those experiments are local, not products.

## What we have not proved

- **The set, in other hands.** We know of nobody who has completed real work with the released parts without knowing their internals.
- **Whole journeys, beyond our own runs.** On 24 December, AI agents took real work through a development build. Three of four journeys, each a complete piece of work, finished with at least one failure on the way. The fourth could not run. On 31 December we ran four journeys on 4.0.0rc11, which differs from 4.0.0 only in the wording of a few messages and in documentation: an interrupted landing, a documentation Mission, an upgrade from 3.2.7, and a software Mission guided by Charter. All four held. They are not the same four, so the two results are not a before-and-after score.
- **The limits of those runs.** They used Linux only. AI agents of the same model did the work and the reviews, in different roles. The Charter journey used Open Packs 0.8.0; a documentation Mission later completed with 0.8.1 through Charter. We did not repeat the four on 4.0.0 itself, and claim no qualification from them. The [report of the runs](https://github.com/open-kitty/spec-kitty/issues/8410#issuecomment-8263541688) and [its follow-up on 4.0.0](https://github.com/open-kitty/spec-kitty/issues/8410#issuecomment-8265760470) list what went wrong as well.
- **Reliability.** The runs also left smaller defects open. One serious defect is fixed: resuming an interrupted consolidation, the step that lands finished work, could leave out later commits and still report success ([#8746](https://github.com/open-kitty/spec-kitty/issues/8746)). It now stops and prints the steps to recover, and you bring in the later commits yourself.
- **The effect of removing so much.** From 16 to 31 December our repositories, Wayfinder excluded, shrank by about 1.44 million lines. That includes 184,000 lines of production code, 549,000 of test code and 424,000 of historical records that remain in Git. Those are counts from our own review. They show how much changed, not whether it is better.

## What changes for you

The [release notes of Spec Kitty 4.0.0](https://github.com/open-kitty/spec-kitty/releases/tag/v4.0.0) give the full list and the installation steps. The main points:

- **Missions in progress:** finish them with 3.2.7 before you upgrade. Version 4.0 keeps them as an archive, but does not continue them.
- **Workflows:** Spec Kitty no longer includes any. Add one from Open Packs, or write your own. Documentation work needs Open Packs 0.8.1.
- **Governance:** agent profiles and governance answers no longer come with Spec Kitty. They come from Open Packs, through Charter 0.3.0, which needs Java 25 or later, or a container. This connection is new.
- **Events:** 13.0.0 replaces the Python package with services and generated clients, and does not read data from 12.x. See its [compatibility notes](https://github.com/open-kitty/spec-kitty-events/blob/main/COMPATIBILITY.md).
- **Gone from Spec Kitty without a replacement:** the tracker integration, the hosted commands and the orchestration API.
- **Licences:** Spec Kitty, Charter, Events and Doc Kitty are now released under the EUPL-1.2 or later. Earlier releases keep the MIT licence, and Open Packs stays MIT.

## Next, in 2027

We first want people who did not build these parts to do real work with them, and to publish what breaks. After that come the execution service, and Charter and Events that let you choose where and how your information is kept. Read [what is next for Open Kitty](../whats-next.md) for the direction and its limits.

Tell us what you would use on its own, and what stops you, in the [community discussions](https://github.com/orgs/open-kitty/discussions).
