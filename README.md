# headless-accelerator

A headless PWA accelerator built on [JAM Stack](https://jamstack.org/) and
[MACH Alliance](https://machalliance.org/mach-technology) principles: vanilla
JavaScript, no front end framework, Contentful for content, Netlify for hosting
and rendering. The front end implements the **SD Library — Rebrand 2026** Figma
design system.

Working on this codebase with an AI agent? Read **[AGENTS.md](./AGENTS.md)**
instead — it carries the phase status, the design-system rules and the known
drift. This file is the orientation for a human arriving new.

## Stack

| Concern | Choice |
|---|---|
| Rendering | Netlify edge functions — server-rendered HTML |
| Client JS | Vanilla, progressive enhancement only (~5 KB) |
| Styling | SCSS driven by Figma-derived design tokens |
| CMS | Contentful, GraphQL delivery API |
| Commerce | Commerce Tools (planned, not integrated) |
| Bundler | Webpack 5 |
| Hosting | Netlify (edge + serverless functions) |

## How it works

**Every page is rendered on the server, from one GraphQL query.**

A request arrives at `netlify/edge-functions/index.js`. That file is deliberately
thin — it reads environment, fetches, renders and responds. Everything that
builds markup lives in `netlify/lib/`, which has no platform dependencies, so the
same code runs in Deno at the edge and under Node in `scripts/render-fixture.js`.

```
request
  ↓
netlify/edge-functions/index.js     env, fetch, render, respond
  ↓
netlify/lib/contentful.js           ONE nested query, composed from the registry
  ↓
netlify/lib/sections/registry.js    which section types exist
  ↓
netlify/lib/sections/wrapper.js     surface, spacing and width around each section
  ↓
netlify/lib/sections/<section>.js   one pure function per section: data in, HTML out
  ↓
complete HTML
```

The page query is **composed**, not hand-written. Each section module exports a
GraphQL `fragment`, and `registry.js` assembles them into the single query that
fetches a page and everything on it. Adding a section to the registry adds its
fields to the query automatically; there is no second place to update and no way
for the query and the renderer to disagree.

**Never write a content fetch in `src/`.** If a section needs data, it comes down
in the page query. The client bundle enhances markup that is already in the DOM —
it never constructs a section, and it never fetches content.

### Why it is built this way

The previous architecture painted only after four serial stages: the edge
function returned a shell plus a spinner, the browser downloaded the bundle, a
client-side renderer fetched the page, and then **every component fetched its own
fields by entry id**. A twelve-component page made fourteen requests before
anything was visible, behind `body:not(.loaded) { visibility: hidden }`.

One nested query and complete server-rendered HTML replaced all of it.

### Progressive enhancement

Interactive sections ship behaviour through a `data-behaviour` registry in
`src/app.js`. The rule is that the markup works first and the script improves it:

- A carousel is a native horizontal scroller before any script runs. Its arrows
  and dots cannot work without JavaScript, so they render `hidden` and the
  behaviour unhides them — a dead control is worse than an absent one.
- An accordion renders every panel expanded, with the copy present and in reading
  order. Collapsing to the first item is the enhancement.
- A video facade is a real link to the player. With JavaScript it swaps in an
  iframe on click, so a visitor who never presses play never loads a third-party
  player.

## The design system is the source of truth

`src/scss/theme/_tokens.scss` holds every brand value, read from the **published
styles** of the Figma file: six colour ramps, six gradients, the 27-entry shadow
matrix, the title and paragraph type scales with desktop *and* mobile steps,
radii and control heights. `src/scss/global/css-vars.scss` emits all of it as
`--sd-*` custom properties.

**Never write a raw design value anywhere but `_tokens.scss`.** No hex, no
`rgba()`, no hand-written `box-shadow`, no px font sizes or radii. Use
`var(--sd-primary-60)`, `var(--sd-radius-card-large)`,
`var(--sd-shadow-primary-medium-30)`, or the Sass maps.

A value that is not in the ramps is either drift in the Figma file or a token
nobody extracted yet. **Both are human decisions — surface them, do not guess the
nearest step.** Rounding `#543cde` to `--sd-primary-60` silently is worse than
reporting a mismatch.

`docs/foundation-usage.md` is the API reference for the type, layout and
component mixins. Read it before writing any section SCSS.
`public/styleguide.html` renders everything using only the public API.

## Sections

The Figma library publishes around thirty page sections. Twelve content types are
built, covering fourteen of them — two types each serve two Figma sections behind
a presentation enum, because the Contentful space is on the free plan with a hard
**25 content type limit**. See "Content type budget" and "Phase 3 status" in
[AGENTS.md](./AGENTS.md) before modelling anything new.

Each section is four files:

| Concern | File |
|---|---|
| Content type | `contentful-migrations/NN_<contentTypeId>.js` |
| Renderer | `netlify/lib/sections/<content-type-id>.js` |
| Registration | `netlify/lib/sections/registry.js` |
| Styles | `src/scss/sections/_<content-type-id>.scss`, `@use`d in `site.scss` |
| Editor docs | `docs/<content-type-id>-usage.md` |

`docs/section-authoring.md` is the guide, with `Text / Content` as the worked
example.

**Model what an editor changes, not what the design contains.** A heading in
`title/large` on `--sd-primary-60` becomes a heading text field — not a font size
picker and not a colour picker. Design decisions live in SCSS. Enum values are
editorial language: `Image Left` / `Image Right`, never `row-reverse`.

## Getting started

```bash
npm install
cp .env.example .env      # then fill in the values below
netlify dev               # http://localhost:8888
```

`.env` needs:

| Variable | What it is |
|---|---|
| `CONTENTFUL_SPACE` | Space id |
| `CONTENTFUL_TOKEN` | Read-only **delivery** token — what the site renders with |
| `CONTENTFUL_MANAGEMENT_TOKEN` | Content **management** token — only `run-migrations.js` and `seed-content.js` use it, and both write to a live environment |
| `CONTENTFUL_ENVIRONMENT` | Environment to read and migrate. Defaults to `master` |
| `CONTENTFUL_PREVIEW` | `true` renders drafts through the Preview API |
| `FIGMA_TOKEN` | Personal access token for the SD Library file |
| `FIGMA_FILE_KEY` | Optional — only to point the tooling at a different Figma file |
| `SHOPIFY_STORE` / `SHOPIFY_TOKEN` | Not in use. Read only by `gqlrequest.js`, which has no callers |

`.env.example` documents each one in full.

Credentials are read in edge and serverless functions only, never in client code.
Webpack's `DefinePlugin` inlines `.env` values into the bundle, so do not
reference a secret from `src/`.

## Commands

```bash
netlify dev        # http://localhost:8888 — the edge function runs, sections render
npm run build      # production webpack build
npm run lint       # eslint, flat config
npm run lint:fix   # autofix
npm run migrate    # apply pending Contentful migrations
```

**Develop against `netlify dev` on port 8888.** That is where the edge function
runs. `npm run dev` is `webpack-dev-server` on port 9000 — no SSR, no sections,
and testing there will mislead you. `netlify dev` spawns it as a child, so a
stray process already holding 9000 makes `netlify dev` report "ready" and then
die on `EADDRINUSE`; clear it with `kill $(lsof -ti:9000)` first.

`npm run lint` and `npm run build` must both pass before any work is complete.

### Rendering without Contentful

```bash
node scripts/render-fixture.js     # writes public/preview.html
```

The fixture drives the real `netlify/lib/` pipeline with fixture data, so section
output can be checked — visually, and by the design-parity agent — without a
Contentful entry existing. The edge function ignores any path containing a dot,
so `preview.html` is served straight from the publish directory.

It is not a substitute for a live page. The fixture calls the renderers directly
and never builds a GraphQL query, so query-level faults — a field-type conflict
between two fragments, or exceeding Contentful's query complexity ceiling — are
invisible to it and appear only against real data.

## Contentful migrations

Migrations live in `contentful-migrations/NN_<contentTypeId>.js` and apply in
numerical order.

```bash
npm run migrate                       # every pending migration
npm run migrate -- --list             # show applied vs pending, change nothing
npm run migrate -- 25 26              # only these
npm run migrate -- --force 26         # re-apply despite the record
npm run migrate -- --no-state         # apply blind, record nothing
```

`contentful-migration` has no notion of what an environment has already seen, so
`run-migrations.js` keeps that record in Contentful itself: a `migrationState`
content type holding one entry whose `applied` field lists the filenames. The
record is per space *and* environment, so a fresh environment replays everything.

Two consequences, both of which have bitten this repo:

- **Never renumber or rename an applied migration.** The record is keyed by
  filename; a rename makes it look pending and it re-applies.
- **Never edit an applied migration to add schema.** It will never re-run, so the
  change lands in a fresh environment and silently misses the live one. Add a
  follow-up migration instead — `27_sectionLayout.js` and
  `48_mediaContentMediaBlockStyle.js` are the pattern.

Applying a migration writes to a live environment. It is a human decision;
agents author and hand over the command.

## Reading Figma

Use `scripts/figma.js`. Never call the Figma API directly, and never echo the
token.

```bash
node scripts/figma.js find "Media / Hero"     # locate a node id by name
node scripts/figma.js spec <id>               # token-resolved spec — start here
node scripts/figma.js node <id> --depth 3     # raw JSON when spec elides something
node scripts/figma.js image <id> --scale 2    # rendered PNG url
node scripts/figma.js styles                  # every published style name
```

`spec` maps every colour, type step, radius, shadow and control height back to
its token name and reports an `unresolved` array for anything it could not match.
Treat every entry as a question — except Figma annotation furniture (sticky
notes, "Dev Note" frames, redline callouts), which you can ignore as long as you
say which.

**Responsiveness is a property of the Figma component, not a default.** A variant
set is responsive only if it has a Device axis. Check the variant names before
assuming.

## Security

`netlify/lib/` builds HTML strings from Contentful fields, which are
author-supplied. `netlify/lib/html.js` exports the helpers and **every**
interpolated value goes through one of them:

| Helper | For |
|---|---|
| `escapeHtml` | text |
| `safeUrl` | hrefs and srcs |
| `safeClassList` | free-form class names |
| `attrs` | attribute maps |
| `variant` | mapping an editorial enum to a CSS modifier |

There are no exceptions and no "trusted" fields — a trusted field is one an
editor can change. The only string interpolated raw is another render function's
already-escaped output.

`variant` is on that list for a reason: `MAP[value] || MAP[fallback]` reads the
prototype chain, so a value naming an `Object.prototype` member returns a
function instead of `undefined` and the fallback never fires, putting
`sd-section--function Object() { [native code] }` into a class attribute.

## Project layout

```
netlify/
  edge-functions/index.js   Thin entry: env, fetch, render, respond.
  functions/gqlrequest.js   GraphQL proxy. Unused since SSR — see AGENTS.md drift.
  lib/html.js               Escaping and interpolation helpers. Use these, always.
  lib/contentful.js         The one page query, composed from the registry.
  lib/document.js           <head> and the page frame.
  lib/chrome/               header.js, footer.js, menu.js
  lib/sections/registry.js  Which section types exist. Add yours here.
  lib/sections/wrapper.js   Surface, spacing and width around each section.
  lib/sections/*.js         One renderer per Figma section.
src/
  app.js                    Client entry — progressive enhancement only.
  behaviours/               One module per interactive section.
  scss/
    site.scss               Entry point. @use only — never @import.
    theme/_tokens.scss      THE design system. Figma-derived. Emits no CSS.
    global/css-vars.scss    Tokens as --sd-* custom properties.
    foundation/             Type mixins, reset, layout.
    components/             Buttons, fields, badges, the section wrapper.
    sections/               One partial per Figma section.
contentful-migrations/      Content type migrations, numbered, applied in order.
scripts/figma.js            Figma CLI. Resolves design values to token names.
scripts/render-fixture.js   Renders the real pipeline to public/preview.html.
docs/                       Per-content-type usage docs for editors.
.claude/                    Agent definitions and the orchestrator skill.
```

## Documentation

**Start here**
- [AGENTS.md](./AGENTS.md) — phase status, design-system rules, known drift
- [Foundation API reference](./docs/foundation-usage.md) — type, layout and component mixins
- [Adding a section](./docs/section-authoring.md) — the four-file walkthrough

**Reference**
- [Contentful GraphQL patterns](./docs/contentful-graphql-patterns.md)
- [SD Library — Rebrand 2026 (Figma)](https://www.figma.com/design/brbBsCFJbbvnsdwpmQor9T/SD-Library---Rebrand-2026)

**Editor documentation** — one per content type, in [`docs/`](./docs/):
`media-content-media`, `media-item`, `media-multicolumn`, `media-tiles`,
`media-video`, `navigation-page-nav`, `promotion-cta-banner`, `review-item`,
`site-settings`, `text-comparison`, `text-content`, `text-disclosure`,
`text-header-subhead`, `text-list`, `trust-team`, `disclosure-item`.
