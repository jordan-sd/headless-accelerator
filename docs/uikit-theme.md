# UIkit Theme (Sleep Doctor Rebrand 2026)

The site's look comes from a UIkit Sass theme built from the designer's Figma
file, **SD Library — Rebrand 2026**
(`brbBsCFJbbvnsdwpmQor9T`). Styling UIkit components should mean editing a
variable or a hook here — not writing new CSS against `.uk-*` selectors.

## File layout

```
src/scss/
├── site.scss                 compiler entry point; import order is load-bearing
├── theme/
│   ├── _tokens.scss          raw Figma values (palette, type, shadow maps). No CSS output.
│   ├── variables.scss        UIkit variable overrides
│   ├── button-mixins.scss    hook-button()      — pill radius, weight 700
│   ├── form-mixins.scss      hook-form()        — 8px radius, 18px text; hook-form-danger()
│   ├── label-mixins.scss     hook-label()       — weight 700
│   └── navbar-mixins.scss    hook-navbar-nav-item() — weight 700
│                             hook-navbar-dropdown-dropbar() — dropbar shadow
├── components/               additive CSS, imported AFTER uikit.scss
│   ├── _typography.scss      desktop h3/h4 steps, .uk-heading-serif
│   ├── _buttons.scss         .uk-button-light-blue, .uk-button-green
│   ├── _navbar.scss          logo sizing, mega-menu columns, off-canvas drawer
│   ├── _tags.scss            .uk-label-discount
│   └── _forms.scss           .uk-form-label-optional, .uk-form-error
└── global/
    ├── css-vars.scss         :root { --sd-* } generated from the token maps
    └── global.scss           .sr-only
```

## Import order

Per the [UIkit Sass docs](https://getuikit.com/docs/sass#create-a-uikit-theme).
**Do not rearrange** — UIkit declares everything with `!default`:

1. `theme/_tokens.scss` + `theme/variables.scss` — variable overrides only work *before* step 2.
2. `variables-theme.scss` + `mixins-theme.scss`
3. `theme/*-mixins.scss` — hook overrides only work *between* steps 2 and 4.
4. `uikit.scss`
5. `global/css-vars.scss`, `global/global.scss`, `components/*` — additive CSS on top.

`uikit.scss` and `uikit-theme.scss` are byte-identical in 3.25.16 (both are just
`@import "components/_import.scss"`). The theme-vs-core distinction is entirely
which variables/mixins file loads first, so step 4 is correct as written.

Keep `@import` rather than `@use` for anything touching UIkit variables — see
[scss-best-practices.md](./scss-best-practices.md).

## Making a change

**Changing a color, size, or spacing value** → edit `theme/variables.scss`, or
`theme/_tokens.scss` if the brand ramp itself changed.

**Changing a property UIkit has no variable for** (border-radius, font-weight)
→ override the hook in `theme/*-mixins.scss`.

> Redefining a hook **replaces** UIkit's version wholesale. UIkit's theme hooks
> are frequently non-empty, so each override in `theme/` re-declares the
> properties UIkit's version set, marked `// -- from UIkit`. Re-check those
> against `node_modules/uikit/src/scss/mixins-theme.scss` on every UIkit upgrade.

**Adding a brand-new modifier** (e.g. another button color) → add it to
`src/scss/components/`, *not* to a `hook-*-misc()` mixin. Those misc hooks have
large non-empty bodies in UIkit's theme; clobbering one silently drops UIkit's
own styles and breaks on upgrade.

## Figma → UIkit mapping

| Figma | UIkit |
|---|---|
| Primary/60 `#543cdd` | `$global-primary-background`, links |
| Primary/80 `#2e1b98` | `$global-secondary-background` — top bar, footer |
| Accent/70 `#039884` | `$global-success-background` |
| Secondary/60 `#e87e27` | `$global-warning-background` |
| Error/70 `#cc4a3c` | `$global-danger-background` |
| Neutral/100 `#28272a` | `$global-emphasis-color` |
| Neutral/80 `#48464d` | `$global-color` (body copy) |
| Neutral/60 `#95939d` | `$global-muted-color`, placeholders |
| Neutral/40 `#dbdadd` | `$global-border`, field borders |

Buttons — Figma publishes five colors against UIkit's four solid modifiers:

| Figma Color | Selector |
|---|---|
| Blue | `.uk-button-primary` |
| White | `.uk-button-default` |
| Orange | `.uk-button-secondary` |
| Light Blue | `.uk-button-light-blue` (custom) |
| Green | `.uk-button-green` (custom) |
| — | `.uk-button-danger` is derived from Error/70; Figma has no danger button |

Tags — Blue is the base `.uk-label`; Orange/Pink/Green map to
`.uk-label-warning` / `-danger` / `-success`, plus `.uk-label-discount`.

Header — the navbar tier is variable-driven (`$navbar-*` in §7 of
`theme/variables.scss`): an 80px white bar, Lato 700 14/18 links in Neutral/100
going Primary/60 on hover. `$navbar-dropdown-width: 220px` is the *per-column*
width, so UIkit's `.uk-navbar-dropdown-width-3` yields a 660px mega menu. The
mobile drawer (§8) inherits Primary/80 from `$global-secondary-background` and
gets `.uk-light` automatically via UIkit's `$offcanvas-bar-color-mode: light`.

Anything the header needs that has no variable behind it — the centered-logo
layouts, mega-menu column headings, `.site-navbar-full` — lives in
`components/_navbar.scss`. Which layout renders is a content decision; see
[site-settings-usage.md](./site-settings-usage.md).

Inverse (`.uk-light`, i.e. the purple footer) keeps white emphasis so links and
the default button stay legible; only `$inverse-base-heading-color` is tinted
Secondary/40 to match the Figma footer column headings.

## CSS custom properties

`global/css-vars.scss` emits 93 `--sd-*` properties on `:root`, generated by
looping the maps in `_tokens.scss` — the full color ramps, six gradients, all 27
shadows, fonts and radii. They exist for the two consumers that cannot read Sass
variables: the Contentful `settings.customStyles` field (injected into `<head>`
by `renderHead()` in `netlify/edge-functions/index.js`) and runtime markup in
`src/components/*.js`.

Naming: `--sd-<ramp>-<step>`, `--sd-gradient-<n>`,
`--sd-shadow-<tint>-<level>-<depth>`.

## Fonts

Lato (400/700) and PT Serif (700), loaded from Google Fonts via `<link>` tags in
`renderHead()`. Workbox runtime caching for `fonts.googleapis.com` and
`fonts.gstatic.com` is already configured in both webpack configs.

Lato is the default for body and headings; `.uk-heading-serif` opts a heading
into PT Serif, matching Figma's parallel `Title/PT Serif/*` scale.

## Known gaps

- **Header promo tier.** Figma's purple top bar (contact info, promo text, search
  and cart) above the main nav has no markup yet. The main nav itself now covers
  the five UIkit layouts, mega menus and a mobile drawer.
- **Footer markup.** Figma's 4-column footer needs markup in
  `netlify/edge-functions/index.js`; `renderFooter()` still emits a flat
  `uk-subnav` and ignores `children`.
- **Toggle switch.** Figma publishes one; UIkit has no toggle component.
- **Figma Variables.** Values were read from the file's *published styles*, not
  Figma Variables — the API token lacks the `file_variables:read` scope. Worth
  adding if we ever want automated token re-sync.
