# Foundation usage

The Phase 1 SCSS foundation: what it exposes, and the rules for using it. Section
partials in Phase 3 should need nothing beyond what is listed here.

Preview everything at `public/styleguide.html` — run `npm run build`, then serve
`public/` and open `/styleguide.html`. It uses only the real public API, so if
something looks wrong there it is wrong.

## Layers

```
theme/_tokens.scss        Figma-derived values. Read by foundation only.
global/css-vars.scss      Tokens as --sd-* custom properties, on :root.
foundation/_type.scss     Type mixins. The only reader of the type scales.
foundation/_reset.scss    Element defaults for Contentful rich text.
foundation/_layout.scss   Container, spacing, grid, rich-text flow.
components/_buttons.scss  .sd-button
components/_fields.scss   .sd-field, .sd-choice, .sd-fieldset
components/_badges.scss   .sd-tag, .sd-badge
```

Colours are used as custom properties (`var(--sd-primary-60)`), never as Sass
variables, so the Contentful `customStyles` field can override them at runtime.
Type and spacing come through the mixins below.

## Type

```scss
@use "../foundation/type" as type;

.thing__heading { @include type.title("large"); }
.thing__heading { @include type.title("large", serif); }     // PT Serif
.thing__standfirst { @include type.subtitle("medium"); }     // title sizes, weight 400
.thing__copy { @include type.paragraph("medium"); }
.thing__copy { @include type.paragraph("large", $sd-font-weight-bold); }
.thing__label { @include type.list-text("medium", $sd-font-weight-bold); }
.thing__tag { @include type.tag; }                            // 11/16 uppercase
.thing__badge { @include type.badge; }                        // 11/12 uppercase
```

**Steps.** `title` and `subtitle`: `xxl`, `xl`, `large`, `medium`, `small`,
`xsmall`. `paragraph` and `list-text`: `large`, `medium`, `small`, `xsmall`. An
unknown step is a compile error, not a silent no-op.

**Which scale.** `paragraph` is body copy. `list-text` is interface text — lists,
form labels, inputs, placeholders, error copy — and has tighter leading at the
same sizes. They are not interchangeable; check the Figma group the text belongs
to.

**Responsiveness is not automatic — it is a property of the Figma component.**
Every mixin defaults to `responsive`, emitting the mobile pair as the base and
the desktop pair above 1080px. Pass `desktop` or `mobile` for a fixed size:

```scss
@include type.paragraph("large", $sd-font-weight-bold, desktop);
```

A Figma component is responsive **only if its variant set has a Device axis**.
Fields does (`Device=Desktop, State=Default`), so it is responsive. Buttons does
not — its axes are Size, Color, Width, Icon, State — so button labels hold one
size at every width. Check the variant names in
`node scripts/figma.js spec <id>` before assuming. Getting this backwards on
buttons also breaks their control heights, which are padding plus line-height.

**Some sections swap steps rather than scaling one.** `Text / Header+Subhead`
pairs desktop `xxl` with mobile `large` — two different steps, not one step's own
pair. Name the mobile step explicitly:

```scss
@include type.title("xxl", $mobile-step: "large");   // 60/68 desktop, 32/38 mobile
```

Every scale mixin takes `$mobile-step`. It applies only to the responsive
viewport; combining it with `desktop` or `mobile` is a compile error.

**`xxl` and `xl` have no mobile pair.** Figma publishes no Mobile/Title style
above Large, so those two steps fall back to their desktop values — a 48px
heading on a phone. Treat their absence as "not for mobile": use them only where
the section handles its own mobile treatment, such as a hero. The `h1`–`h6`
defaults in the reset deliberately use only steps that exist at both viewports.

**Gradient text.** Figma fills some headings with a published gradient rather
than a flat colour:

```scss
.thing__accent { @include type.gradient-text(1); }
```

It sets a solid fallback first and only goes transparent inside `@supports`,
because `background-clip: text` plus `color: transparent` renders invisible text
where the property is unsupported. Do not simplify that away.

## Layout

```scss
@use "../foundation/layout" as layout;

.thing { @include layout.section(80); }         // padding-block: 80px
.thing { @include layout.section(80, 100); }    // top 80, bottom 100
.thing__inner { @include layout.container; }
.thing__cols { @include layout.grid(3); }       // 3 equal columns, 60px gap
.thing__cols { @include layout.grid(2, 40); }   // 2 columns, 40px gap
.thing__stack { @include layout.stack(24); }    // vertical flex, 24px gap
padding-top: layout.space(32);                  // a raw scale value
```

**Spacing scale:** 4, 8, 12, 16, 20, 24, 30, 32, 40, 60, 80, 100. These are
measured off the Figma section frames, not published tokens — Figma publishes no
spacing variables, which is why they live here rather than in `_tokens.scss`.
An unknown step is a compile error.

**`section()` requires its padding.** Every section in the Figma library
specifies its own vertical padding (40, 60, 80 and 100 all appear), so there is
no default to fall back on.

**The container is 960px of content.** `max-width` is 992px with 16px of inline
padding, which produces exactly 960px of content and the 240px gutters Figma
draws at 1440px, while holding a 16px gutter on a phone. Full-bleed sections —
Figma draws several — skip the container or use `.sd-container--full`.

## Rich text

Contentful RichText output must be wrapped in `.sd-rich-text`:

```html
<div class="sd-rich-text">${documentToHtmlString(field.json)}</div>
```

The reset zeroes element margins, so unwrapped rich text renders as one solid
block. Spacing is opt-in rather than on the elements because sections lay out
with flex and grid `gap`, and global element margins would compound with it.

Inside the wrapper: 16px between blocks, 32px above a heading that follows
content, 12px below a heading, 8px between two consecutive headings.

## Components

Full markup for each is in `public/styleguide.html`. The rules that are not
obvious from the markup:

**Buttons.** Size and colour modifiers are required; `wide` and no-icon are the
defaults. Sizes `large`/`medium`/`small`, colours `blue`/`green`/`light-blue`/
`orange`/`white`, plus `narrow`, `icon-left`, `icon-right`.

```html
<a class="sd-button sd-button--large sd-button--blue" href="/x">Label</a>
<button class="sd-button sd-button--small sd-button--white sd-button--narrow" disabled>Label</button>
```

Navigating controls are `<a>`, acting controls are `<button>`; both take the same
classes. Disable with `[disabled]` on a button or `[aria-disabled="true"]` on a
link. `sd-button--white` has no border by design, so it is invisible on a white
background — it is for use on tinted or dark surfaces.

**Fields.** The error state needs the class *and* the ARIA attributes:
`sd-field--error` on the wrapper, `aria-invalid="true"` and `aria-describedby`
pointing at the `.sd-field__error` element on the control. The class is what you
see; the attributes are what gets announced. Never one without the other.

Control heights are 54px above 1080px and 44px below, derived from padding plus
line-height. The border width is subtracted from the padding because a Figma
stroke does not add to a frame's height whereas a CSS border does — do not
"correct" the padding back to Figma's number without also fixing the height.

**Tags and badges.** Same chrome, different type: tag is 11/16, badge is 11/12.
Variants `blue`, `orange`, `pink`, `green`, `green-solid`. Their horizontal
padding (8px) is this project's choice — Figma does not publish it.

## Known deviations from Figma

Recorded so nobody has to rediscover them:

- **Field padding is 1px under Figma's**, to keep control heights exact. See
  above.
- **Tag horizontal padding is not published** in Figma; 8px is a local decision.
- **The off-canvas scrim** (`rgba(0, 0, 0, 0.5)`) has no Figma equivalent and no
  ramp step is a neutral black, so it is a local decision.
- **`--sd-divider` (`#e9ecf2`)** is an off-ramp colour the Figma header and footer
  use for the nav rule and the legal links. Declared in `_tokens.scss` section 4b
  and pending designer confirmation of the intended ramp step.
- **The footer logo** is the dark wordmark knocked out to white with a filter.
  Figma specifies a light two-tone variant that does not exist as an asset.
- **Green button hover label** is Primary/10 (`#faf9ff`) where every other button
  state uses Neutral/10 (`#ffffff`). Reproduced faithfully, but it looks like an
  inconsistency in the Figma file rather than an intent — worth raising with the
  designer.
