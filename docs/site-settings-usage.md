# Site Settings Model & Edge Function Rendering

The `siteSettings` model stores global configuration properties for the application (SEO defaults, injection scripts/stylesheets, and UI Kit navigation layouts). 

Unlike page-specific components, the global site settings are queried and rendered on the server side via the Netlify Edge Function (`/netlify/edge-functions/index.js`), injecting the header and footer into the site's base HTML wrapper.

## Contentful Content Model Structure

### Site Settings (`siteSettings`)
- **title** (Symbol, Required): Display name of the entry (e.g. "Global Settings").
- **headerMenu** (Reference to `NavigationMenu`, Optional): Reference to the navigation menu entry for the top header.
- **footerMenu** (Reference to `NavigationMenu`, Optional): Reference to the navigation menu entry for the page footer.
- **defaultSeoTitle** (Symbol, Optional): Fallback page title if the individual Page entry doesn't specify one.
- **defaultSeoDescription** (Text, Optional): Fallback page meta description if the individual Page entry doesn't specify one.
- **customScripts** (Text, Optional): Custom raw script injections appended right before the closing `</body>` tag (e.g. analytics, pixel trackers).
- **customStyles** (Text, Optional): Custom raw CSS style overrides injected inside the `<head>` block.
- **headerSticky** (Boolean, Optional, Defaults to true): Enables UI Kit sticky navbar behavior.
- **headerAlignment** (Symbol, Optional, Defaults to "left"): Alignment of the navigation list inside the header. Valid validations: `['left', 'right', 'center']`.
- **headerDropdownHover** (Boolean, Optional, Defaults to true): If true, dropdown menus trigger on hover. If false, dropdowns open only on click.
- **headerDropdownAnimation** (Symbol, Optional, Defaults to "uk-animation-slide-top-small"): UI Kit animation class to apply when opening dropdowns. Valid validations: `['uk-animation-fade', 'uk-animation-slide-top-small', 'uk-animation-slide-bottom-small', 'uk-animation-scale-up']`.

---

## Menu Configuration Schema

The `headerMenu` and `footerMenu` link to entries of type `NavigationMenu`. The structure of `NavigationMenu` contains a `menu` JSON field representing a tree of links.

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

---

## Static Assets

Following PWA performance guidelines, branding assets are kept as static assets to ensure reliable offline availability and immediate rendering:
- **Logo**: Stored in `/public/assets/images/logo.svg`.
  - The header loader automatically falls back to settings `title` text if the static SVG is not found.
- **Favicons & Touch Icons**: Stored in `/public/favicon.ico` and `/public/apple-icon.png` (used by native OS PWA installers).
