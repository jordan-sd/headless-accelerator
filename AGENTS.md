# AGENTS.md

Context and instructions for AI coding agents working on the headless-accelerator
project. Read the "Rebuild status" section first — this repo is mid-rebuild, and
most mistakes an agent makes here come from treating the current state as the
intended one.

## Project overview

A headless PWA accelerator built on JAM Stack and MACH Alliance principles:
vanilla JavaScript, no front end framework, Contentful for content, Netlify for
hosting and rendering, Commerce Tools for commerce (not yet integrated). The
front end implements the **SD Library — Rebrand 2026** Figma design system.

**Stack**
- **Rendering**: Netlify edge functions (server-rendered HTML)
- **Client**: vanilla JS, progressive enhancement only
- **Styling**: SCSS driven by Figma-derived design tokens
- **CMS**: Contentful (GraphQL delivery API)
- **Commerce**: Commerce Tools (planned)
- **Bundler**: Webpack 5
- **Hosting**: Netlify (edge + serverless functions)

## Rebuild status

The project is being rebuilt off UIkit and onto the Figma design system. Work is
phased; know which phase you are in before you write anything.

| Phase | Scope | State |
|-------|-------|-------|
| 0 | Strip UIkit, delete the UIkit-shaped content model and components, add migration state tracking, build the Figma tooling and agent workflow | **Done** |
| 1 | SCSS foundation — reset, type scale, layout, base components (buttons, fields, badges) from Figma | **Done** |
| 2 | Flip rendering to full edge SSR: one nested GraphQL query, complete HTML from the edge, client JS for enhancement only | **Done** — migrations 27–29 pending application |
| 3 | Build the ~30 Figma sections — content types, renderers, SCSS — in order: Text, Media, Trust/Promotion/Utility/Navigation, then Product | **In progress** — 12 section types built covering 14 Figma sections; 3 blocked on designer input; Product deferred. See "Phase 3 status" below |

### What Phase 0 removed, and why it matters

UIkit is gone: the dependency, the theme layer (`theme/variables.scss` and four
`*-mixins.scss` files that existed only to bend UIkit toward Figma), the SCSS
component overrides, and 456 lines of `site.scss` that were largely fighting
UIkit's own slider and slideshow styles.

Also removed: the eleven UIkit-primitive components in `src/components/`
(`card`, `tile`, `grid`, `slider`, `slideshow`, `cover`, `accordion`, …), their
usage docs, migrations `01`–`16` that defined their content types, and
`src/templates/page.js`, which held the client-side render pipeline.

**Consequence: the app does not currently render a usable page.** That is
expected, not a bug to fix opportunistically:

- No page sections render at all — the content types and components that produced
  them are gone, and Phase 2/3 rebuild them.
- The header and footer still render, but **unstyled**. The edge function's
  `renderHeader`, `renderFooter`, `renderOffcanvasNav` and page shell still emit
  UIkit markup and `uk-*` attributes, and there is no longer any UIkit CSS or JS
  to act on them. Phase 2 rewrites that markup against Figma's `Global / Header`
  and `Global / Footer`; leaving it in place until then keeps the header layout
  logic, the five `HEADER_LAYOUTS`, and the escaping helpers intact.

`npm run build` and `npm run lint` pass. Do not reinstate a client-side renderer
to "make it work again" — that is exactly what Phase 2 replaces, and do not
half-rewrite the header markup outside Phase 2.

### What Phase 1 added

`src/scss/foundation/` and `src/scss/components/`, plus three text-style groups
that the original token extraction had missed — `$sd-list-scale`, `$sd-tag-type`
and `$sd-badge-type`. **`docs/foundation-usage.md` is the API reference; read it
before writing any section SCSS.** `public/styleguide.html` renders everything
using only the public API.

Two rules from that work generalise, and both cost real time to rediscover:

- **Responsiveness is a property of the Figma component, not a default.** A
  variant set is responsive only if it has a Device axis. Fields has one; Buttons
  does not, so button labels hold one size at every width. Check the variant
  names before assuming, and note that `$sd-title-scale`'s `xxl` and `xl` steps
  have no mobile pair at all — Figma publishes none, which means "not for mobile"
  rather than "full size on mobile".
- **A Figma stroke does not change a frame's height; a CSS border does.**
  Declaring Figma's padding verbatim on a bordered control makes it 2px too tall.
  Fields subtracts the border width from padding-block to keep the 54/44px
  heights exact.

### What Phase 2 added

Rendering moved into the edge function. `netlify/lib/` holds every module that
builds markup and has no platform dependencies, so the same code runs in Deno at
the edge and under Node in `scripts/render-fixture.js`. The edge function itself
just reads environment, fetches, renders and responds.

**`docs/section-authoring.md` is the guide for Phase 3.** `Text / Content` is the
worked example: migration `29_textContent.js`, renderer
`netlify/lib/sections/text-content.js`, styles `src/scss/sections/_text-content.scss`.

Also changed:

- **CSS is a real stylesheet.** webpack extracts to `/css/site.css` via
  `mini-css-extract-plugin`. `style-loader` injected CSS from JavaScript, which
  was invisible only because the old shell hid the body until the bundle ran —
  under SSR that is a flash of unstyled content on every page.
- **The spinner, the loading element and `body:not(.loaded)` are gone.**
- **Header and footer are rebuilt** against Figma's Global / Header and
  Global / Footer. The five UIkit `HEADER_LAYOUTS` and the dropdown/dropbar
  options are replaced by Figma's variants; migration 28 omits the old fields.
- **The client bundle is 5 KB** and does progressive enhancement only, through a
  `data-behaviour` registry in `src/app.js`.
- **Live preview refetches rendered HTML** and swaps `#site_header`, `main` and
  `#site_footer`. The SDK is a dynamic import behind a `data-preview` check, so
  it code-splits out of the main bundle and production visitors never load it.
  One renderer implementation, on the server.

### Content type budget — 25 hard limit

The Contentful space is on the free plan: **25 content types, space-wide.** This
is a real constraint on Phase 3, not a footnote, and it is the first thing to
check before modelling anything.

Live in `master`: **21 of 25**, with 4 free — see "Phase 3 status" below for the
full allocation. Migrations 21-48 are applied; 49 is pending.

`seoText` was removed by `49_seoTextRemoval.js`, which takes the space to **20 of
25 once applied**. It existed because the old architecture rendered every
component client-side, so it was the one block a crawler could see in the server
response. Under edge SSR every section is server-rendered and the reason is gone;
`page.seoTitle` and `page.seoDescription` remain, since those are the actual
`<meta>` fields. A closing block of copy is now a `textContent` section placed
last, which gets rich text and the section wrapper's surface and spacing rather
than a plain Text field escaped into a rich-text container.

Check before you model:

```bash
curl -s -H "Authorization: Bearer $CONTENTFUL_MANAGEMENT_TOKEN" \
  "https://api.contentful.com/spaces/$CONTENTFUL_SPACE/environments/master/content_types?limit=100" \
  | python3 -c "import json,sys; print(len(json.load(sys.stdin)['items']), '/ 25')"
```

There are ~30 Figma sections and one type per section does not fit. The plan:

1. **Defer all 8 Product sections.** They need Commerce Tools, which is not
   integrated, and they are the most type-hungry family.
2. **Share repeater item types rather than one per section.** Three cover most of
   the library: `mediaItem` (image, title, body, link) for Tiles, Multicolumn,
   Team and Featured Logos; `reviewItem` for Trust / Reviews; `disclosureItem`
   (title, body) for Accordion and Tabs. One type per section's items would cost
   eight or more slots for the same result.
3. **Prefer a field over a type.** A short list of links, a set of logos, or a
   handful of stats is a JSON or asset-array field, not a content type. Only
   promote a repeater to its own type when the item has more than about three
   fields or needs reuse across entries.
4. **Do not model a section speculatively.** A slot spent on a section nobody has
   asked for is a slot unavailable to one they have.

That budget leaves roughly 14 section types after the three shared item types —
about half the non-Product library. This is a proof of concept; the plan is to
upgrade the Contentful plan before building the rest, so pick the sections that
prove the most and record what was skipped rather than trying to squeeze all of
them in.

### Phase 3 status — what was built, blocked and skipped

The allocation the budget actually produced. **13 migrations are authored and
pending; none have been applied.** After `npm run migrate` the space holds
**21 of 25** types, leaving 4 free — 1 free once the three blocked sections land.

| # | Content type | Figma section(s) it serves |
|---|---|---|
| 29 | `textContent` | Text / Content |
| 30 | `textHeaderSubhead` | Text / Header+Subhead |
| 31 | `mediaItem` | shared items: Tiles, Multicolumn, Team, List |
| 32 | `reviewItem` | shared items: Reviews *(consumer blocked, see below)* |
| 33 | `disclosureItem` | shared items: Tabs, Accordion |
| 34 | `mediaTiles` | Media / Tiles |
| 35 | `textDisclosure` | Text / Tabs **+** Text / Accordion |
| 36 | `trustTeam` | Trust / Team |
| 38 | `mediaMulticolumn` | Media / Multicolumn (8 variants from 4 fields) |
| 39 | `mediaContentMedia` | Media / Content+Media |
| 40 | `mediaVideo` | Media / Video **+** Trust / Video |
| 41 | `textList` | Text / List |
| 42 | `textComparison` | Text / Comparison |
| 45 | `promotionCtaBanner` | Promotion / CTA Banner |
| 46 | `navigationPageNav` | Navigation / Page Nav |

Two merges each serve two Figma sections behind a presentation enum, because one
type per section does not fit: `textDisclosure` (`Accordion` / `Tabs`) and
`mediaVideo` (`Centered` / `Gallery` / `Testimonial`). Do not split them without
a spare slot.

**Needed no content type at all** — check this list before modelling anything
that looks like a section:

- **`Utility / Button`** is the button variant sheet (Large Wide 264x54, Medium
  Wide 212x44, …), already built as `.sd-button` in Phase 1.
- **`Promotion / Badge`** is a 179x24 chip — icon plus tagline in five colours —
  near-covered by `.sd-tag`. It needs a leading-icon variant, not a type.
- **`Utility / Back to top`** is a 40x40 floating chevron drawn over a product
  listing backdrop. Client JS plus a `siteSettings` toggle. Not built.

**Blocked on designer input. Migration numbers 37, 43 and 44 are reserved.**
Each was stopped at the spec stage rather than guessed at, which is the workflow
behaving correctly — see "Reading Figma".

- **`mediaHero` (37)** — Media / Hero. The headline is 72/80 with no published
  text style attached; `$sd-title-scale` tops out at `xxl` 60/68 and Figma
  publishes nothing larger. The subhead is Lato weight 500 at 24/36; only 400 and
  700 exist. *Is 72/80 an intended new step, or should this hero use `xxl`?*
- **`trustReviews` (43)** — Trust / Reviews. A 12px card radius with no matching
  token, a Lato 500 24/36 intro, and a "Verified buyer" label at 11/15 matching
  no published style. Also see the shadow note in "Known drift".
- **`trustFeaturedLogos` (44)** — Trust / Featured Logos. Lato 900 (Black) is not
  in the system. Its mobile heading is 24/30 where `$sd-title-scale.large`
  declares 32/38 — a step conflict, not a rounding question. And the mobile logo
  row draws 826px of content in a clipping 393px frame, cutting one logo mid-word
  and dropping two: marquee, scroller or wrap is unspecified, with no prototype
  flow to say which.

**Deferred deliberately:** `Utility / Form` (the most type-hungry section left —
it wants a `formField` item type on top of its own) and
`Navigation / Hero Navigation` (one variant; Page Nav proves the pattern more
cheaply). Plus all 8 Product sections, per rule 1 above.

**`migrationState` costs one of the 25.** If the last slot matters more than the
tracking, move the applied record to a repo-committed JSON manifest keyed by
space and environment and delete the content type — `run-migrations.js` is the
only thing that reads it.

### Running the agent workflow

`.claude/agents/` and `.claude/skills/` are read at session start. Agents created
or edited during a session are **not** loadable by name until the next session —
`subagent_type: 'figma-spec'` will fail. Until then, spawn a general-purpose
agent and tell it to read `.claude/agents/<name>.md` as its operating
instructions; that works, and it is also a decent test of whether a definition
is self-sufficient.

The review stage is not a formality. On the first section it ran on, the builder
reported that it had fixed the gradient's contrast on the dark surface, and it
had not — `gradient-text`'s fallback only applies where `background-clip: text`
is unsupported, so the gradient still won at 1.78:1. `design-parity` measured it.
Run token-guard and design-parity on every section, and treat the builder's
own account of what it fixed as a claim to check, not a result.

### Migrations 27–30 are written but not applied

The page query asks for `surface`, `spacing`, `width`, `headerVariant` and the
rest, so **live pages return 500 until someone runs `npm run migrate`**. That is
expected, and the error names the exact missing fields. Applying them writes to a
live Contentful environment and is a human decision — agents never run migrate.

`CONTENTFUL_MANAGEMENT_TOKEN` is now set in `.env`, so `npm run migrate` will
work. `--list` is read-only and creates nothing; the `migrationState` content
type appears on the first real run.

### The old render model, and why it is being replaced

The previous architecture painted only after four serial stages: the edge
function returned a header/footer shell plus a spinner, the browser downloaded
the bundle, `page.js` fetched the page and its section list, and then **every
component fetched its own fields by entry id** through
`/.netlify/functions/gqlrequest`. A twelve-component page made fourteen requests
before anything was visible, behind
`body:not(.loaded) { visibility: hidden }`.

Phase 2 replaces all of it with one nested GraphQL query in the edge function and
complete server-rendered HTML. **Never write a content fetch in `src/`.** If a
section needs data, it comes down in the page query.

## Architecture

```
netlify/
  edge-functions/index.js   Thin entry: env, fetch, render, respond.
  functions/gqlrequest.js   GraphQL proxy. Unused since Phase 2 — see Known drift.
  lib/html.js               Escaping and attribute helpers. Use these, always.
  lib/contentful.js         The one page query, composed from the registry.
  lib/document.js           <head> and the page frame.
  lib/chrome/               header.js, footer.js, menu.js
  lib/sections/registry.js  Which section types exist. Add yours here.
  lib/sections/wrapper.js   Surface, spacing, width around each section.
  lib/sections/*.js         One renderer per Figma section.
src/
  app.js                    Client entry — progressive enhancement only.
  components/
    component-abstract.js   Base class: live preview subscribe + inspector props.
  templates/
    template-abstract.js    Base class for page templates (Phase 2).
  common/utils.js           Shared helpers.
  scss/
    site.scss               Entry point. @use only — never @import.
    theme/_tokens.scss      THE design system. Figma-derived. Emits no CSS.
    global/css-vars.scss    Tokens as CSS custom properties. Generated from maps.
    global/global.scss      Utilities.
    foundation/_type.scss   Type mixins. The only reader of the type scales.
    foundation/_reset.scss  Element defaults for Contentful rich text.
    foundation/_layout.scss Container, spacing, grid, rich-text flow.
    components/             Buttons, fields, badges. See docs/foundation-usage.md.
contentful-migrations/      Content type migrations, numbered, applied in order.
scripts/figma.js            Figma CLI. Resolves design values to token names.
docs/                       Per-content-type usage docs for editors.
.claude/                    Agent definitions, orchestrator skill, workflow.
```

## The design system is the source of truth

`src/scss/theme/_tokens.scss` holds every brand value, read from the **published
styles** of the Figma file via the REST API: six colour ramps, six gradients, the
full 27-entry shadow matrix (3 tints x 3 levels x 3 depths), the title and
paragraph type scales with desktop *and* mobile steps, radii, and control
heights. `global/css-vars.scss` generates all of it as `--sd-*` custom properties.

**Rules, without exception:**

1. **Never write a raw design value** anywhere but `_tokens.scss`. No hex, no
   `rgba()`, no hand-written `box-shadow`, no px font sizes or radii. Use
   `var(--sd-primary-60)`, `var(--sd-radius-pill)`,
   `var(--sd-shadow-primary-medium-30)`, or the Sass maps.
2. **Never edit `_tokens.scss` to accommodate a design that does not match it.**
   A value that is not in the ramps is either drift in the Figma file or a token
   nobody extracted yet. Both are human decisions — surface them and ask.
3. **Never guess the nearest token.** Rounding `#543cde` to `--sd-primary-60`
   silently is worse than reporting a mismatch.
4. **Use `@use`, never `@import`.** UIkit's docs required `@import` so its
   `!default` variables could be overridden. UIkit is gone; the constraint is
   gone with it.

## Reading Figma

`FIGMA_TOKEN` in `.env` is a personal access token for the SD Library file. Use
`scripts/figma.js` — never call the Figma API directly, and never echo the token.

```bash
node scripts/figma.js find "Media / Hero"     # locate a node id by name
node scripts/figma.js spec <id>               # token-resolved spec — start here
node scripts/figma.js node <id> --depth 3     # raw JSON when spec elides something
node scripts/figma.js image <id> --scale 2    # rendered PNG url
node scripts/figma.js styles                  # every published style name
```

`spec` is the important one: it maps every colour, type step, radius, shadow and
control height back to its token name, and reports an `unresolved` array for
anything it could not match. Responses are cached in `.figma-cache/` (gitignored);
pass `--fresh` to bypass.

Treat every `unresolved` entry as a question. The exception is Figma annotation
furniture — sticky notes, "Dev Note" frames, redline callouts. Ignore those, and
say which ones you ignored.

### The section library

The Figma file publishes ~30 page sections in nine families, and Phase 3 models
one Contentful content type per section:

| Family | Sections |
|--------|----------|
| Global | Header, Footer |
| Media | Hero, Multicolumn, Content+Media, Video, Tiles |
| Product | Featured Product, PDP, Sticky CTA, Collection Grid, Comparison, Listing, Interactive Infographic, Product Specs |
| Text | Content, Tabs, Header+Subhead, List, Comparison, Accordion |
| Trust | Reviews, Video, Team, Featured Logos |
| Promotion | Badge, CTA Banner |
| Utility | Back to top, Form, Button |
| Navigation | Page Nav, Hero Navigation |
| Page Templates | Policy, Flyout Cart, Course, Okendo Reviews, Profile, Sleepio |

`Page Templates` are full page layouts, not sections — they belong in
`src/templates/`, not in the section content model.

## Commands

```bash
npm run dev        # netlify dev -> http://localhost:8888  (edge functions live)
npm run build      # production webpack build
npm run lint       # eslint, flat config
npm run lint:fix   # autofix
npm run migrate    # apply pending Contentful migrations
```

**Always develop against `http://localhost:8888`.** That is Netlify's dev proxy,
where the edge function runs. Port 9000 is the raw webpack server — no SSR, no
sections, and testing there will mislead you.

`npm run lint` and `npm run build` must both pass before reporting work complete.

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
content type holding one draft entry whose `applied` field lists the filenames.
Both are created on first run. The record is per space *and* environment, so a
fresh environment replays everything.

Two consequences:

- **Never renumber or rename an applied migration.** The record is keyed by
  filename; a rename makes it look pending and it re-applies.
- **Agents do not run migrations.** Applying one writes to a live Contentful
  environment. Author the file, verify it parses, confirm it shows as pending
  with `--list`, and hand the command to the user.

### Modelling rules

Model what an editor changes, not what the design contains. A heading in
`title/large` on `--sd-primary-60` becomes a heading text field — not a font size
picker and not a colour picker. Design decisions live in SCSS.

Enum values are editorial language, never CSS. `Image Left` / `Image Right`, not
`row-reverse`. The old model leaked UIkit's vocabulary into Contentful (`Muted`,
`XLarge`, `addContainer`) so editors had to learn a CSS framework to build a page.
Do not repeat that.

Rich text fields need explicit `enabledMarks` and `enabledNodeTypes`, enabling
only what the section's SCSS actually styles. Asset fields need
`{ linkMimetypeGroup: ['image'] }`.

Every content type gets `docs/<content-type-id>-usage.md` — every field, its type,
whether it is required, valid values, and what the rendered result looks like.
Editors read these.

## Security

### Escaping in the edge function

`netlify/edge-functions/index.js` builds HTML strings from Contentful fields,
which are author-supplied. It exports `escapeHtml`, `safeUrl`, and
`safeClassList`; **every** interpolated value goes through one of them — text
through `escapeHtml`, hrefs through `safeUrl`, class names through
`safeClassList`. A "trusted" field is one an editor can change. The only
acceptable un-escaped interpolation is another render function's already-escaped
output.

### Credentials

- Never commit tokens. `.env` is gitignored.
- `CONTENTFUL_TOKEN` is the read-only delivery token.
  `CONTENTFUL_MANAGEMENT_TOKEN` is a Content Management API token and is only
  used by `run-migrations.js`.
- Credentials are read in edge and serverless functions only, never in client
  code. Webpack's `DefinePlugin` inlines `.env` values into the bundle — do not
  reference a secret from `src/`.
- All external API calls from the browser go through
  `netlify/functions/gqlrequest.js`.

## Code style

### JavaScript
- Standard style via ESLint 9 flat config: no semicolons, single quotes, 2-space
  indent. Run `npm run lint:fix` before reporting done.
- ES6+: `const`/`let`, arrow functions, destructuring, template literals.
- Section renderers are pure functions — data in, HTML string out. No DOM access,
  no side effects, no fetching.
- Client JS enhances markup already in the DOM. It never constructs a section.

### SCSS
- One partial per section: `src/scss/sections/_<content-type-id>.scss`, registered
  with `@use` in `site.scss`.
- Tokens only. One class prefix per section, no nesting past two levels, no
  `!important`.
- Use the foundation: `type.title()`, `type.paragraph()`, `layout.container`,
  `layout.section()`, `layout.grid()`, `layout.space()`. Do not re-derive a font
  size, a container width or a media query — `docs/foundation-usage.md` has the
  full API.
- Namespace Sass built-ins (`list.nth`, `map.get`). The bare global functions are
  deprecated and the build surfaces them as warnings.

### Accessibility
- Semantic landmarks; headings descend without skipping levels.
- Navigating controls are `<a>`, acting controls are `<button>`.
- Real `alt` text from the Contentful asset description; `alt=""` for decorative.
- Images below the fold get `loading="lazy"` plus explicit `width`/`height` from
  the asset dimensions in the GraphQL query.
- Interactive behaviour handles keyboard and ARIA state, and respects
  `prefers-reduced-motion`.

### File naming
- Components and templates: kebab-case (`component-abstract.js`)
- Migrations: `NN_camelCaseContentTypeId.js`
- Docs: kebab-case (`site-settings-usage.md`)

## The agent workflow

`.claude/` defines a small set of specialists and an orchestrator. Prefer them
over doing each step inline — they carry the rules above in their own prompts, so
delegating is how those rules actually get applied.

| Agent | Does |
|-------|------|
| `figma-spec` | Reads Figma via `scripts/figma.js`, returns a token-resolved spec |
| `contentful-modeler` | Authors the migration and usage doc from a spec |
| `section-builder` | Server-rendered markup, SCSS partial, enhancement JS |
| `design-parity` | Compares the built section against the Figma frame |
| `token-guard` | Reviews a diff for this repo's four recurring violations |

**One section:** use the `build-section` skill. It sequences spec → model → build
→ review and stops to ask when a spec comes back blocked.

**Several sections:** use the `build-sections` workflow, passing section names as
`args`. Each section runs its own pipeline, so one slow Figma read does not hold
up the rest. It defaults to the six Text sections.

The stages are ordered because each one's output is the next one's input. A
content type modelled without a spec invents fields; markup written without a
content type invents data. Do not parallelise within a section, and do not skip
the spec because a section "looks simple".

## Commit and PR conventions

Conventional commits: `feat:`, `fix:`, `docs:`, `refactor:`, `style:`, `chore:`.

Do not commit unless asked. Rebuild work happens on `rebuild/*` branches. PRs
should name the phase they belong to, list changed files, include screenshots for
anything visual, and state explicitly what was left undone.

## Automated dependency updates (Jules)

Jules periodically checks for outdated npm packages and updates them when the
build succeeds.

1. `npm outdated --json` — note `current`, `wanted`, `latest`.
2. Update one package (or one small related group) at a time, patch and minor
   first. Pin `package.json` to the latest working version, keeping `^`.
3. `npm install`, then `npm run build` — must complete without errors.
4. `npm run lint` — must introduce no new errors.
5. On success, keep it and move on. On failure, revert `package.json`, reinstall,
   log the package and version that broke, and continue.
6. Commit as `chore: update dependencies to latest working versions`, with a PR
   summary of what was updated and what failed.

**Priority order:** dev dependencies (linters, build tools) → polyfills
(`browserify-*`, `buffer`) → core dependencies (`@contentful/*`, `marked`).

**Safety rules**
- Never skip `npm run build`.
- Major bumps: check the changelog. If breaking changes need code edits, flag
  them for human review — do not make the edits automatically.
- `webpack-graphql-loader` is pinned to `1.x`. Do not update it.
- `package-lock.json` is gitignored in this repo, so there is no lock file to
  commit.

**Packages needing care**

| Package | Notes |
|---------|-------|
| `webpack` | Major updates may need changes in both webpack configs |
| `sass` / `sass-loader` | May introduce deprecation warnings; verify SCSS compiles |
| `eslint` / `@eslint/js` | Must stay in sync; verify `eslint.config.js` |
| `@contentful/*` | API changes can break the CMS integration; test the queries |
| `webpack-graphql-loader` | Pinned to `1.x` |

## Known drift

Things that are stale or unfinished, so nobody has to rediscover them:

- **`npm run dev` is `webpack-dev-server` on port 9000, not `netlify dev`.** The
  Commands section above says otherwise and is wrong. Run **`netlify dev`** to get
  the edge function on 8888; it spawns `npm run dev` as its own child on 9000, so
  a webpack server already holding 9000 makes `netlify dev` come up, report
  "ready", then die on `EADDRINUSE` and shut down. Kill the stray first
  (`kill $(lsof -ti:9000)`). Netlify CLI is installed via Homebrew, not npm.
- **`.sd-section--dark`'s ink inversions are low-specificity defaults, and the
  `:where()` that makes them so is load-bearing. Fixed; do not undo it.**
  `components/_section.scss` writes them as
  `:where(.sd-section--dark) :is(h1,…,h6)` and
  `:where(.sd-section--dark) a:where(:not(.sd-button))`, both (0,0,1). That places
  them above `foundation/_reset.scss`'s element defaults on source order and below
  any section's own `.sd-x__title { … }` at (0,1,0).
  Written plainly as `.sd-section--dark :is(…)` they weighed (0,1,1) and beat
  every section partial, which produced a defect class that cost five sections to
  find one at a time: a section would set `--sd-section-accent` on a light card
  over the dark band and the custom property would be correct while the `color`
  declaration reading it had already lost. The visible results were white-on-white
  clinician names in `trustTeam`, white-on-white tile titles in
  `mediaMulticolumn`'s Framed Cards, and a silently inert accent in
  `textDisclosure` and `textList`.
  The fix was verified by diffing computed colours across all 21 dark fixture
  sections before and after: of 70 measured elements exactly two changed, both
  activating a section's own accent that had been dead code
  (`textDisclosure__title` and `trustTeam__name`, each `#ffffff` -> `#f3bf7e` at
  7.28:1). Nothing regressed. The local `(0,2,0)` restatements added while
  hunting the bug are now redundant but harmless, and were left in place as
  explicit documentation of intent.
  A section that wants the band's white ink still gets it by saying nothing. If a
  section looks wrong on the dark band, fix the section — removing the `:where()`
  is the trap, not the cure.
- **The container-radius steps are extracted now, but the four values want a
  designer's confirmation.** `_tokens.scss` section 5 adds
  `$sd-radius-card-small` 12px, `-medium` 16px, `-large` 20px and `-xlarge` 24px,
  emitted as `--sd-radius-card-*`, and all eight affected partials use them: no
  raw radius pixel value and no local radius Sass variable remains in
  `src/scss/sections/`. Before this, six partials used `--sd-radius-field` (8px)
  as a stand-in and flagged it UNRESOLVED while three wrote raw local values, so
  the library rendered two different wrong answers to the same missing token.
  What is still open is not the code but the source: Figma publishes **no** radius
  variables, so like the spacing scale these are measured off the section frames
  rather than read from published styles — which is why the original extraction,
  which read only published styles, missed them. The measured provenance of each
  step is recorded in the token block. A designer should confirm that 12/16/20/24
  are four intended steps rather than four incidental measurements.
- **Font weights 500 and 900 appear in the Figma file** and do not exist in the
  system (`$sd-font-weight-regular` 400, `$sd-font-weight-bold` 700 only). This
  blocks `mediaHero` and `trustReviews` (Lato 500) and `trustFeaturedLogos`
  (Lato 900). None of the nodes carrying them has a published text style attached,
  so they are local overrides rather than a documented ramp.
- **One Figma shadow style disagrees with `$sd-shadow-depths` depth 10, and it is
  most likely drift in that one style. Accepted, not fixed.** Figma effect style
  `759:88` is `0 4px 12px -4px rgba(33,19,109,0.12)` where the repo renders
  `--sd-shadow-primary-light-10` as `0 6px 12px -4px`, and `figma-spec` suspected
  a 2px y-offset error in the extraction — which would have affected every
  `*-light-10` / `*-medium-10` / `*-dark-10` shadow. Evidence since then points
  the other way: `Navigation / Page Nav`'s Pills bar draws
  `0 6px 18px -2px rgba(57,56,61,0.12)`, whose y-offset **is** 6px, matching the
  token. A second depth-10 style agreeing with the repo makes `759:88` an outlier
  rather than the ramp being wrong. Still not conclusive — nobody has diffed all
  27 shadow styles against the file — but the systemic reading is now the less
  likely one, and the deviation is a known accepted difference rather than an open
  risk. Worth a full shadow audit if anyone touches `_tokens.scss` section 6.
- **Three contrast failures are inherited from the design source, not introduced
  by the implementation.** All are reproduced faithfully and flagged in code, and
  none should be "fixed" by snapping to a different token: Text / List's number
  pill is `--sd-secondary-50` on `--sd-secondary-20` at **1.97:1**; Gradient 1's
  warm end measures **2.82:1** on white and **2.67:1** on Figma's own `#fef8ee`
  band, under the 3:1 large-text floor; Media / Content+Media's card check disc
  separates from its panel at **1.19:1** whichever way round the two ramp steps
  go. They need a designer, not a developer.
- **The global `:focus-visible` ring fails on the dark band.**
  `foundation/_reset.scss` draws `2px solid var(--sd-primary-60)` (`#543cdd`),
  which is **1.78:1** on `--sd-primary-80` — WCAG 1.4.11 / 2.4.11 want 3:1. This
  is the same 1.78:1 the type layer already computes to justify suppressing
  Gradient 1 on dark; the reasoning was never carried across to focus rings.
  `mediaVideo` solved it locally with a two-tone inset ring carrying 12.16:1
  between its own bands; the global default is still unfixed.
- **`scripts/render-fixture.js` does not cover two `mediaMulticolumn` variants** —
  Number + Media, and Full Image Cards. Their CSS is correct when the class
  combination is forced in the browser, but no fixture entry exercises the
  renderer branch, so `design-parity` could not verify them end to end. The
  Carousel entry also supplies exactly as many items as columns, so
  `scrollWidth === clientWidth` and the arrows correctly hide themselves —
  meaning the arrow path is never exercised either. Separately, the icons-dark
  fixture comment claims the icons are "stroked in `currentColor`, so this is
  where an icon that failed to invert with the surface disappears"; that is
  wrong, because the icon is an `<img>` and takes nothing from `currentColor`.
- **An `<img>` icon cannot invert with the surface.** Media / Tiles, Text / List
  and Media / Multicolumn all render editor-supplied icons as `<img>`, so CSS
  cannot recolour them per band. A Figma-correct Primary/80 icon on the dark
  surface is `#2e1b98` on `#2e1b98` — invisible. Editor docs now say to upload a
  light asset for dark bands; the alternatives are inlining the SVG or keeping
  those variants off the dark surface.
- **`netlify/functions/gqlrequest.js` has no callers.** It existed for the
  client-side fetches Phase 2 removed. Delete it, or keep it deliberately for
  future interactive data (cart, search) and say so.
- **Figma's header shows search, account and cart controls** that are not built —
  they need Commerce Tools and a search provider. `Simple+Cart` is likewise not a
  `headerVariant` option. Rendering dead icons would look finished and behave
  broken.
- **Footer logo and social icons: resolved.** The footer uses the light two-tone
  assets exported from Figma (`public/assets/images/logo-light.svg`,
  `logo-mark-light.svg`) and the invert filter is gone. The moon's two child
  ellipses carry an unresolved `#bdc2f6`, but the boolean result Figma renders
  and exports is Primary/30 `#cbc4f6`, which is what the assets use. Social links
  are 34px icon buttons with inline `currentColor` SVGs from
  `netlify/lib/chrome/icons.js`, picked by the menu item's `cssClass`; an
  unrecognised key falls back to a text link.
- **`public/index.html` was a UIkit-era static placeholder** shadowing `/` in
  `netlify dev`. Removed. Note that `netlify dev` falls through to the origin when
  an edge function returns 404, so a missing page shows the dev server's own
  error rather than the rendered 404 — production returns the rendered one.
- **`scripts/seed-content.js`** creates a demo page, sections and site settings so
  there is something to render. `--dry-run` prints the plan. It writes to a live
  environment, so it is a human decision like `npm run migrate`.
- **`src/graphql/` is empty.** The webpack `graphql-loader` rule and the `graphql`
  dev dependency are still configured for a pattern nothing uses. Either Phase 2
  puts the page query there as a `.graphql` file, or both should be removed.
- **`README.md` still describes the UIkit architecture** and the component list
  Phase 0 deleted. It needs the same treatment this file just got.
- **`docs/component-abstract-usage.md`** documents the client-fetch-per-component
  pattern Phase 2 removes. Accurate for the base class's live-preview helpers,
  misleading about data flow.
- **`docs/scss-best-practices.md`** predates the UIkit removal and is now
  superseded by `docs/foundation-usage.md`. It should be deleted or rewritten.
- **`public/styleguide.html`** is served from the publish directory, so it will be
  live on any deploy. Fine while rebuilding; decide before launch whether it moves
  behind a redirect or gets removed.
- **Tag horizontal padding and the Green button's hover label colour** deviate
  from, or are absent in, the Figma file. Both are recorded under "Known
  deviations" in `docs/foundation-usage.md`.
- **`ComponentAbstract.rerenderInPlace()`** relies on client-side rendering. Under
  edge SSR, inspector mode still works (data attributes render server-side) but
  live *updates* need a hydration path or they degrade to a reload. Unresolved —
  Phase 2 has to decide.
- **`netlify/edge-functions/index.js`** still emits UIkit markup throughout the
  header, footer, off-canvas nav and page shell — including the loading spinner
  and `body:not(.loaded) { visibility: hidden }`. Phase 2's scope.
- **`25_siteSettings.js`**'s `headerDropdownAnimation` enum holds `uk-animation-*`
  values. Phase 2 replaces them with the Figma motion treatment.
- **`23_section.js`** still uses UIkit's `style`/`size` vocabulary
  (`Muted`, `XLarge`) and its `components` field accepts any entry because the
  content types it used to validate are gone. Phase 3 rewrites both.
- **`template-abstract.js`** is currently unreferenced. It is the Phase 2 base
  class, kept deliberately.

## Resources

- [Project README](./README.md) — stale, see "Known drift"
- [Foundation API reference](./docs/foundation-usage.md)
- [Adding a section](./docs/section-authoring.md)
- [Editor documentation](./docs/)
- [SD Library — Rebrand 2026 (Figma)](https://www.figma.com/design/brbBsCFJbbvnsdwpmQor9T/SD-Library---Rebrand-2026)
- [Contentful GraphQL API](https://www.contentful.com/developers/docs/references/graphql/)
- [contentful-migration](https://github.com/contentful/contentful-migration)
- [Netlify edge functions](https://docs.netlify.com/edge-functions/overview/)
