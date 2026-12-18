---
affected_files: []
cycle_number: 1
mission_slug: org-website-01MA4152
reproduction_command:
reviewed_at: '2026-12-18T07:45:22Z'
reviewer_agent: claude::reviewer-renata
wp_id: WP04
---

# WP04 review feedback (cycle 1) - reviewer-renata

Verdict: changes requested. One accuracy defect blocks; the rest are should-fix items that are cheap to make in the same pass.

Verified and fine: frontmatter valid (dockitty-validate-frontmatter, 3 files); every internal route (/values/, /governance/, /history/, /ecosystem/) exists in the WP02 manifest / navigation; every anchor used exists as a heading in the .github sources (serve-a-purpose, respect-agency-and-responsibility, take-pleasure-in-the-work, make-useful-things-independently-useful, learn-rather-than-calcify, what-we-learnt, before-open-kitty, the-move-to-open-kitty, how-we-put-this-into-practice); NOTICE (Spec Kit, MIT); first commit 2025-08-21; robertDouglass is the main Oct 2025 committer and the Oct/Nov 2025 README points at github.com/Priivacy-ai/spec-kitty; HISTORY.md transfer and logo wording; doc-kitty Accreditation; OCDD motto. No email addresses. Individual commit authors are not listed. Contributors pages are linked per repository.

## Must fix

**Issue 1 - acknowledgements.md:31, unsourced claim about the company.** "Spec Kitty was built by many people, in its for-profit years and as an open-source project" is not supported by any cited source, and HISTORY.md says "Spec Kitty began as an open-source project". The sentence reads as two separate eras (a for-profit one, then an open-source one) and characterises the former company's commercial status on a public page. Fix: drop "in its for-profit years and as an open-source project" (for example "Spec Kitty was built by many people, and Open Kitty continues with them."), or cite a source the Operator approves for the wording.

## Should fix

**Issue 2 - acknowledgements.md:25-27, empty placeholder section.** The members list lives only in an HTML comment, so the page renders a bare "The Spec Kitty organisation" heading with nothing under it. Add one visible draft line (for example "To come: the members of the former spec-kitty GitHub organisation, named individually.") so the Operator sees what is pending when he reviews the rendered page. Keep the comment if you like.

**Issue 3 - foundations.md:17, 21, 33, 37 and ways-of-working.md:37, creed text retyped without quotation.** Several sentences copy CREED.md verbatim or nearly so, unmarked: "Tools, methods and organisational arrangements are means to..." (17), "Humans remain responsible for their objectives, values, decisions and delegated authority..." (21), "Knowledge should be available without dependence..." and "A project that helps somebody on its own is a success, even if they never use the rest of the ecosystem." (33), "We should be able to question even our preferred practices..." (37), and "Use these ideas where they help. A useful contribution does not require..." (ways-of-working 37). Write by reference means introduce and link: either say it in a fresh one-line introduction or mark it as a quotation of the creed, so the page cannot drift silently when the Operator revises the creed (C-005).

**Issue 4 - foundations.md, T015 coverage.** T015 names "freedom with responsibility" and "joy and craftsmanship (the motto)". Freedom with responsibility has no section of its own (it is only implied by "Intent, expectations, execution"), and the motto at lines 9-11 is not linked to its source. Add a short "Freedom with responsibility" paragraph linked to /governance/ (or the creed's "Respect agency and responsibility"), and link the motto to /values/#take-pleasure-in-the-work (or to the home page, where the README carries it).

## For the Operator's attention (not defects)

- acknowledgements.md:17 credits Stijn Dejongh by name; HISTORY.md names the quickstart but not him, and the quickstart sits under the sddevelopment-be account. The credit rests on the Operator's ruling; consider adding the quickstart repository itself as the cited source next to HISTORY.md.
- The HumanLayer show-me skill (offered in T016, sourced by Spec Kitty's NOTICE) is not on the page; Common Docs and S3 are. Confirm the omission is intended.
- doc_status stays draft (correct). Note that dockitty-check-links reports DK_PUBLISH_DRAFTS=on by default, so the build may publish draft pages; that is WP02's pipeline, but it matters for C-005 before Pages is enabled.

## Not verifiable here

github.com page links (spec-kit, Priivacy-ai, robertDouglass, stijn-dejongh, quickstart, common-docs, /graphs/contributors, /commits/main, doc-kitty#accreditation, issues) and sociocracy30.org are blocked by the proxy. open-kitty.github.io/{wayfinder,open-packs,spec-kitty-charter,spec-kitty}/ return 200; NOTICE and CONTRIBUTORS.md on raw.githubusercontent.com return 200.
