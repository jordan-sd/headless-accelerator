# Site Settings Model & Edge Function Rendering

The `siteSettings` model stores global configuration properties for the application (SEO defaults, injection scripts/stylesheets, and UI Kit navigation layouts). 

Unlike page-specific components, the global site settings are queried and rendered on the server side via the Netlify Edge Function (`/netlify/edge-functions/index.js`), injecting the header and footer into the site's base HTML wrapper.

## Contentful Content Model Structure

### Site Settings (`siteSettings`)
- **title** (Symbol, Required): Display name of the entry (e.g. "Global Settings").
- **headerMenu** (Reference to `NavigationMenu`, Optional): Reference to the navigation menu entry for the top header.
- **headerMenuRight** (Reference to `NavigationMenu`, Optional): Optional second menu rendered on the right-hand side of the header. With a centered logo it fills the space to the right of the mark; with the other layouts it becomes a right-aligned utility nav (account, cart, CTA). See [Header Layout](#header-layout).
- **footerVariant**, **footerTagline**, **newsletterHeading**, **newsletterActionUrl**, **footerMenuColumns**, **footerSocialMenu**, **footerLegalMenu**, **copyrightText**: the footer. See [Footer](#footer).
- **defaultSeoTitle** (Symbol, Optional): Fallback page title if the individual Page entry doesn't specify one.
- **defaultSeoDescription** (Text, Optional): Fallback page meta description if the individual Page entry doesn't specify one.
- **customScripts** (Text, Optional): Custom raw script injections appended right before the closing `</body>` tag (e.g. analytics, pixel trackers).
- **customStyles** (Text, Optional): Custom raw CSS style overrides injected inside the `<head>` block.
- **headerSticky** (Boolean, Optional, Defaults to true): Enables UI Kit sticky navbar behavior.
- **headerLayout** (Symbol, Optional, Defaults to "logo-left-nav-left"): Arrangement of the logo and menus inside the header. Valid validations: `['logo-left-nav-left', 'logo-left-nav-right', 'logo-left-nav-center', 'logo-center-split', 'logo-center-nav-below']`. See [Header Layout](#header-layout).
- **headerAlignment** (Symbol, Optional, Defaults to "left"): **Deprecated** — superseded by `headerLayout`, and only read when `headerLayout` is empty. Valid validations: `['left', 'right', 'center']`.
- **headerContainerWidth** (Symbol, Optional, Defaults to "default"): Header container width. `default` = fixed max width, `expand` = fills wide screens, `full` = edge to edge. Valid validations: `['default', 'expand', 'full']`.
- **headerMobileBreakpoint** (Symbol, Optional, Defaults to "md"): Width below which the menus collapse into the off-canvas drawer. `sm` = 640px, `md` = 960px, `lg` = 1200px. Valid validations: `['sm', 'md', 'lg']`.
- **headerTransparent** (Boolean, Optional, Defaults to false): Renders the header with no background so it overlays the page — pair it with a dark hero, since it also applies `uk-light`. With `headerSticky` on, the solid bar returns on scroll.
- **headerDropbar** (Boolean, Optional, Defaults to false): Stretches dropdowns to the full viewport width below the header instead of sitting inside the container. Pairs well with multi-column dropdowns.
- **headerDropdownHover** (Boolean, Optional, Defaults to true): If true, dropdown menus trigger on hover. If false, dropdowns open only on click. Touch devices always use click.
- **headerDropdownAnimation** (Symbol, Optional, Defaults to "uk-animation-slide-top-small"): UI Kit animation class to apply when opening dropdowns. Valid validations: `['uk-animation-fade', 'uk-animation-slide-top-small', 'uk-animation-slide-bottom-small', 'uk-animation-scale-up']`.
- **headerDropdownAlign** (Symbol, Optional, Defaults to "left"): Which edge a dropdown aligns to relative to its parent item. Valid validations: `['left', 'center', 'right']`.
- **headerDropdownDuration** (Integer, Optional, Defaults to 200): Dropdown animation length in milliseconds (0-2000).
- **headerDropdownDelayHide** (Integer, Optional, Defaults to 800): How long a dropdown stays open after the pointer leaves it, in milliseconds (0-2000). Hover mode only.

---

## Header Layout

`headerLayout` selects the markup branch used by `renderHeader()` in
`/netlify/edge-functions/index.js`. `headerMenu` is the primary menu;
`headerMenuRight` is optional in every layout.

```
logo-left-nav-left        [ LOGO  Menu Menu Menu .................. Right ]
logo-left-nav-right       [ LOGO ................. Menu Menu Menu   Right ]
logo-left-nav-center      [ LOGO ....... Menu Menu Menu ..........  Right ]
logo-center-split         [ Menu Menu ........ LOGO ........ Right Right ]
logo-center-nav-below     [ ................. LOGO .................Right ]
                          [ ............. Menu Menu Menu ................ ]
```

**Backwards compatibility.** Entries created before this field existed have
`headerLayout` empty, so the deprecated `headerAlignment` is read instead:
`left` → `logo-left-nav-left`, `right` → `logo-left-nav-right`, `center` →
`logo-left-nav-center`. An unrecognised `headerLayout` falls back the same way.
Set `headerLayout` and the older field is ignored.

**Centered logo without a second menu.** `logo-center-split` needs items on both
sides of the mark. If `headerMenuRight` is empty, `headerMenu` is split in half,
with the extra item going to the left on an odd count. To choose the break point
yourself, add `nav-split` to the `cssClass` of the first item that should appear
on the right.

---

## Footer

Rendered by `netlify/lib/chrome/footer.js` against Figma's Global / Footer.
Fonts, colours and spacing are fixed by the design; editors control the words,
the links and which variant renders.

### Fields

| Field | Type | Required | What it does |
|---|---|---|---|
| `footerVariant` | Symbol: `Standard`, `Simple` | No (Standard) | **Standard** is the full footer: logo, signup block, social icons, up to four link columns, then copyright and legal links. **Simple** is one row of logo mark, copyright and legal links, for focused pages such as checkout. |
| `newsletterHeading` | Symbol | No | The large orange title of the signup block, e.g. "Better sleep, delivered". Also the screen-reader label of the email field. Standard only. |
| `footerTagline` | Text | No | The line under that title, e.g. "Join our mailing list for regular sleep tips, exclusive deals, and more." Standard only. |
| `newsletterActionUrl` | Symbol | No | Where the signup form posts. **Leave it empty and the email field and Subscribe button are not rendered at all** — the title and tagline still show. There is no default endpoint. |
| `footerMenuColumns` | References to `navigationMenu`, max 4 | No | One link column each. The menu's `menuTitle` is the column heading and renders exactly as typed — type it in capitals ("SHOP") if you want capitals. On phones each column becomes a collapsible row. Standard only. |
| `footerSocialMenu` | Reference to `navigationMenu` | No | The row of round social icons. See [Social icons](#social-icons). Standard only. |
| `footerLegalMenu` | Reference to `navigationMenu` | No | Small links beside the copyright (Privacy Policy, Terms…). Both variants. See [Highlighted legal link](#highlighted-legal-link). |
| `copyrightText` | Symbol | No | The copyright line, exactly as typed, e.g. "© 2026 Sleep Doctor. All rights reserved." or "©2026 Sleep Doctor LLC". Left empty it renders "© {current year} {site title}. All rights reserved.", so the year never goes stale. Both variants. Added by migration 50. |

### Social icons

Each item in `footerSocialMenu` picks its icon with its `cssClass`. The item's
`title` is not shown — it becomes the link's name for screen readers, so make it
the network's name ("Instagram").

| `cssClass` | Icon |
|---|---|
| `facebook` | Facebook |
| `x` | X |
| `twitter` | X (the old name still works) |
| `youtube` | YouTube |
| `instagram` | Instagram |
| `tiktok` | TikTok |

Matching ignores case. An item with none of these renders as a plain text link
rather than an empty circle — that is how to add a network there is no icon for
yet. Icons appear in the order the menu lists them.

```json
[
  { "title": "Facebook", "url": "https://facebook.com/sleepdoctor", "cssClass": "facebook", "openInNewTab": true },
  { "title": "Instagram", "url": "https://instagram.com/sleepdoctor", "cssClass": "instagram", "openInNewTab": true }
]
```

### Highlighted legal link

Add `highlight` to a `footerLegalMenu` item's `cssClass` and it renders pink and
underlined, as Figma draws "*Medical Disclaimers". A leading `*` in the title is
kept out of the underline, so type the title as `*Medical Disclaimers`.

### What renders where

- **Standard, desktop:** logo, signup block and social icons on the left; link
  columns on the right; a rule, then copyright left and legal links right.
- **Standard, phone:** everything centred and stacked; link columns become
  collapsible rows (collapsed until tapped); legal links stacked, copyright last.
  Without JavaScript the columns simply show open.
- **Simple:** logo mark and copyright, then the legal links — one row on
  desktop, a centred stack on a phone.

---

## Menu Configuration Schema

The `headerMenu`, `headerMenuRight` and footer menu fields link to entries of type `NavigationMenu`. The structure of `NavigationMenu` contains a `menu` JSON field representing a tree of links.

Each node accepts `title`, `url`, `cssClass`, `openInNewTab` and `children`. Nesting is unbounded and how it renders depends on depth:

| Depth | Desktop header | Off-canvas drawer |
|---|---|---|
| 1 level | Plain navbar link | Plain link |
| 2 levels | Single-column dropdown | Collapsible section |
| 3 levels | **Multi-column dropdown** — each second-level item becomes a column heading, its children the column's links | Nested collapsible sections |
| 4+ levels | Static indented lists inside the column | Nested collapsible sections |

The footer menus render flat and ignore `children`. See [Footer](#footer).

### Multi-column dropdowns

A dropdown becomes multi-column automatically as soon as **any** second-level item has its own `children` — there is no field to switch on. Column count comes from the number of second-level items, so a top-level item with three children that each have their own children produces a three-column mega menu.

UI Kit only ships column widths for two through five columns. A menu with more than five second-level items reuses the five-column width and wraps onto further rows, so five is the practical limit for one dropdown. A single column renders as a normal dropdown rather than a very narrow one.

Column headings are plain text when the second-level item has no `url`, and a link when it does — leave `url` blank for a heading that only groups its children.

### Mobile navigation

Below `headerMobileBreakpoint` the desktop menus are replaced by a toggle that opens an off-canvas drawer. The drawer mirrors the **entire** tree at any depth as a collapsible accordion, and includes `headerMenuRight` after a divider. No extra configuration is needed; a header with no menus renders neither the toggle nor the drawer.

### Sample Menu JSON Value
```json
[
  {
    "title": "Home",
    "url": "/",
    "cssClass": "home-link",
    "openInNewTab": false,
    "id": "3ca4cbb1-3856-4fba-9769-197eef589d5c",
    "children": []
  },
  {
    "title": "Support",
    "url": "/support",
    "cssClass": "",
    "openInNewTab": false,
    "id": "14f7a928-82cf-49f2-a75b-0fb2217dd669",
    "children": [
      {
        "title": "Contact Us",
        "url": "/contact-us",
        "cssClass": "contact-link",
        "openInNewTab": false,
        "id": "91231def-06ee-4c58-bbcc-034569bd106b",
        "children": []
      }
    ]
  }
]
```

### Sample Multi-Column Menu JSON Value

Three levels under a single top-level item, producing a three-column dropdown. `Pillows` has no `url`, so it renders as a plain heading.

```json
[
  {
    "title": "Shop",
    "url": "/shop",
    "cssClass": "",
    "openInNewTab": false,
    "children": [
      {
        "title": "Mattresses",
        "url": "/mattresses",
        "children": [
          { "title": "Foam", "url": "/mattresses/foam", "children": [] },
          { "title": "Hybrid", "url": "/mattresses/hybrid", "children": [] }
        ]
      },
      {
        "title": "Pillows",
        "url": "",
        "children": [
          { "title": "Memory Foam", "url": "/pillows/memory-foam", "children": [] }
        ]
      },
      {
        "title": "Bedding",
        "url": "/bedding",
        "children": [
          { "title": "Sheets", "url": "/bedding/sheets", "children": [] }
        ]
      }
    ]
  }
]
```

---

## Applying schema changes

The header fields above were added by `contentful-migrations/26_siteSettingsHeaderLayout.js`:

```bash
npm run migrate -- 26
```

> **Run the migration in every environment before deploying the edge function.**
> Contentful's GraphQL API rejects the whole query with an error — while still
> returning HTTP 200 and a `null` `data` — if it is asked for a field the
> environment does not have. The edge function then falls back to empty settings
> and renders a default, menu-less header on every page. The errors are logged,
> so check the Netlify edge function logs if a deploy loses its navigation.

Note that Contentful `defaultValue` only applies to entries created *after* a
migration runs, so the existing Site Settings entry keeps `headerLayout` empty
until someone sets it. That is intentional — it is what triggers the
`headerAlignment` fallback described above.

---

## Static Assets

Following PWA performance guidelines, branding assets are kept as static assets to ensure reliable offline availability and immediate rendering:
- **Logo**: Stored in `/public/assets/images/logo.svg`.
  - The header loader automatically falls back to settings `title` text if the static SVG is not found.
  - Sizing lives in `src/scss/components/_navbar.scss`, not in the markup.
- **Footer logos**: `/public/assets/images/logo-light.svg` (Standard) and `/public/assets/images/logo-mark-light.svg` (Simple) — the light two-tone wordmark and mark from Figma, drawn for the brand-coloured footer. Social icons are inline SVG in `netlify/lib/chrome/icons.js`, not files.
- **Favicons & Touch Icons**: Stored in `/public/favicon.ico` and `/public/apple-icon.png` (used by native OS PWA installers).
