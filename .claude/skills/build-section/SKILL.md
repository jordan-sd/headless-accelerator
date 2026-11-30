---
name: build-section
description: Build one Figma section end to end — spec, Contentful content type, server-rendered markup, SCSS, and review. Use when asked to implement, port, or rebuild a section from the SD Library Rebrand 2026 Figma file (for example "build the Media / Hero section", "implement Trust / Reviews"). Orchestrates the figma-spec, contentful-modeler, section-builder, token-guard, and design-parity agents in order.
---

# Build a section

One section, five stages, in order. Each stage's output is the next stage's input,
so do not run them concurrently or skip ahead — a content type modelled without a
spec invents fields, and markup written without a content type invents data.

## Stage 1 — Spec

Delegate to the **figma-spec** agent. Give it the section name as it appears in
the Figma library (`Media / Hero`, `Trust / Reviews`); it resolves the node id
itself.

If the spec comes back with unresolved values that are not Figma annotation
furniture, **stop and ask the user**. Unresolved values mean either the design
drifted from the published styles or `_tokens.scss` needs extending, and both are
the user's call. Do not let a later stage guess.

## Stage 2 — Content model

Delegate to the **contentful-modeler** agent with the spec. It writes the
migration and the usage doc, and registers the type on the section wrapper in
`23_section.js`.

It will not apply the migration. Report the pending migration to the user and let
them run `npm run migrate` — it writes to a live Contentful environment.

## Stage 3 — Implementation

Delegate to the **section-builder** agent with both the spec and the content type
it now has to render. Server-rendered markup in the edge function, one SCSS
partial, JS only if the section is genuinely interactive.

## Stage 4 — Review

Run **token-guard** and **design-parity** concurrently — they read different
things and neither depends on the other.

`design-parity` needs a running dev server (`npm run dev`, then
`http://localhost:8888`) and a page that actually uses the new section. If
neither exists, say so and run `token-guard` alone rather than reporting the
section verified.

## Stage 5 — Report

Tell the user:

- What was built, and which files changed
- The pending migration and the command to apply it
- Every finding from stage 4, and whether you fixed it or left it
- **What is not done** — variants skipped, states the Figma file did not specify,
  behaviour stubbed. Be specific. A section reported complete with a missing
  variant costs more to discover later than to admit now.

Do not commit. The user decides when work lands.

## When a stage fails

Fix and re-run that stage; do not carry a broken result forward. If a stage fails
twice for the same reason, stop and tell the user what is blocking rather than
working around it — a section built around a wrong spec is worse than an
unfinished one.
