# Adding a section

How to add one Figma section to the site. `Text / Content` is the worked
example — read those four files alongside this and the pattern is obvious.

| Concern | File |
|---|---|
| Content type | `contentful-migrations/NN_<contentTypeId>.js` |
| Renderer | `netlify/lib/sections/<content-type-id>.js` |
| Registration | `netlify/lib/sections/registry.js` |
| Styles | `src/scss/sections/_<content-type-id>.scss`, `@use`d in `site.scss` |
| Editor docs | `docs/<kebab-case-name>-usage.md` — `textHeaderSubhead` becomes `text-header-subhead-usage.md` |

The `build-section` skill runs this whole sequence with the specialist agents.
Do it by hand and the steps are the same.

## 1. Read the design

```bash
node scripts/figma.js find "Media / Hero"
node scripts/figma.js spec <id>
```

Stop if `unresolved` contains anything that is not Figma annotation furniture.
An unresolved value means the design drifted from the published styles or
`_tokens.scss` is missing something, and both are human decisions.

Check the variant names while you are there. **A component is responsive only if
its variant set has a Device axis** — that decides whether your type mixins take
the default `responsive` or a fixed `desktop`.

## 2. Model the content type

Model what an editor changes, not what the design contains. Enum values are
editorial language, never CSS. Rich text fields enable only the node types your
SCSS actually styles. Full rules in AGENTS.md.

Take the next free migration number; never renumber an applied one. Register the
type on the section wrapper in the same migration:

```js
migration.editContentType('section').editField('components').items({
  type: 'Link',
  linkType: 'Entry',
  validations: [{ linkContentType: ['textContent', 'mediaHero'] }]
})
```

That list is cumulative — include every type registered so far, not just yours.

Do not apply the migration. `npm run migrate` writes to a live environment and
is the human's call.

## 3. Write the renderer

A section module exports exactly three things:

```js
export const contentType = 'MediaHero'          // the GraphQL __typename

export const fragment = `
  fragment mediaHeroFields on MediaHero {
    sys { id }
    heading
    image { url description width height }
  }
`

export function render (data, ctx) { /* returns an HTML string */ }
```

`render` is pure: data in, string out. No DOM, no fetching, no side effects. It
runs in Deno at the edge and in Node in the fixture renderer, so it must not
touch platform globals.

**Escaping is not optional.** Text through `escapeHtml`, hrefs through
`safeUrl`, class names through `safeClassList`, attribute maps through `attrs`.
The only string interpolated raw is `ctx.richText(...)` output, which is already
escaped.

`ctx` carries `richText(json)` and `onUnknown(typename, id)`. It is injected
rather than imported so the module stays platform-free.

Add `inspect(entryId, fieldId)` to each editable element — that is what makes
click-to-edit work in Contentful's preview sidebar.

Then register it in `registry.js`. The page query picks up your fragment
automatically; there is nothing else to wire.

## 4. Write the styles

One partial, one class prefix, flat specificity, no nesting past two levels.
Every value from a token or `layout.space()`. Use the foundation mixins rather
than re-deriving a font size or a media query — see `docs/foundation-usage.md`.

Read the surface accent rather than naming a brand colour:

```scss
.sd-thing__highlight { color: var(--sd-section-accent); }
```

Sections get dropped onto white, light grey, brand tint and dark bands. Naming
`--sd-primary-80` directly paints brand-on-brand the moment an editor picks the
dark surface — which is exactly the bug that put that custom property there.

## 5. Verify

```bash
npm run build && npm run lint
node scripts/render-fixture.js     # renders public/preview.html
```

Add your section to the fixture in `scripts/render-fixture.js` and check it in a
browser. The fixture runs the real pipeline, so it verifies the renderer without
a Contentful entry existing — which matters, because the entry cannot exist until
someone applies your migration.

Then check it against Figma at 1440px and 390px, and confirm the computed colours
resolve to ramp values rather than pasted hexes.

## Things that will bite you

- **A section that renders nothing must return `''`.** The wrapper drops empty
  sections so the page does not get a band of padding around nothing.
- **The wrapper owns spacing, surface and width.** Your section styles its own
  internals only. Do not set a background or vertical padding on the section root.
- **Unregistered types are skipped, not thrown.** A live environment still holds
  entries this codebase no longer renders; one legacy entry must not 500 a page.
- **Do not fetch in `src/`.** If a section needs data, add it to the fragment.
