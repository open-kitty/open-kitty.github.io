---
title: What is next for Open Kitty?
description: "Where we are heading in 2027: a matching set of releases, an execution service, and Charter and Events that let you choose where your information is kept."
doc_status: active
updated: 2026-12-31T12:00:00Z
kind: Explanation
---

We are moving from taking things apart to putting them to use. This page is for anyone who uses our tools, or is waiting for the right moment to start. It describes direction, not dates or promises. For what already happened, read the [changelog](./changelog/README.md).

## First: a set that works together

Charter, Events, Open Packs and Doc Kitty have final releases. Spec Kitty 4.0 is still in release candidates, with final refinement work to follow. We want one matching set of releases, and then to do real work with it: write something, build something, and publish what breaks.

Until that works for someone who did not build it, everything below comes second.

## An execution service

Today, Spec Kitty's command line both offers the commands and does the work behind them. We want to turn the part that does the work into a service that keeps running.

- The command line becomes one user of that service. Editors, agent harnesses and shared work interfaces could be others.
- The rules for moving work forward stay in one place, whichever interface you use.
- The first step we have in mind is small and read-only: finding and reading the specifications, plans and reviews that belong to a piece of work.

This is a direction, with a design that is [still a candidate](https://open-kitty.github.io/wayfinder/design/execution-domain-and-undertaking-custody/). Nothing is available to install, and you can still influence it in [its discussion](https://github.com/orgs/open-kitty/discussions/20).

## Your information, where you want it

One principle guides the next work on Charter and Events: [information should outlive the applications entrusted with it](https://open-kitty.github.io/wayfinder/context/principles/).

Charter and Events both keep their information as files, in a folder you point them to. We want to go further, in this order:

1. **Get it out, and back.** You should be able to read, export, restore and move your information without depending on the service that wrote it.
2. **Choose where it is kept.** Each project should be able to name its own location, even when several projects share one service.
3. **Choose how it is kept.** Plain files, a Git repository and a database suit different needs. We want to support more than one format, as long as each keeps the guarantees that make the record trustworthy.

For Events, the design work is open in [issue 417](https://github.com/open-kitty/spec-kitty-events/issues/417). For Charter, we have not published a design yet.

## Charter and Events, beyond storage

- **Charter:** make it easier for people and agents to ask for guidance in the middle of their work, with or without Spec Kitty.
- **Events:** let several projects share one service. Today you run a pair of services for each repository.

## What we are trying out

We are experimenting with multi-harness consistency, and with multi-layered interaction between people and agents. These experiments are local. What holds up will find its way into the parts above.

## Help us choose

Tell us which of these would make a difference to you, in the [community discussions](https://github.com/orgs/open-kitty/discussions). Real work that is not software is especially welcome: it tests our assumptions best.
