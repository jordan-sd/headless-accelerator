/* eslint-disable no-undef */

// =============================================================================
// Escaping
// =============================================================================
// Menu titles, urls and css classes are author-supplied strings from a
// free-form Contentful JSON field, so everything interpolated into markup below
// goes through one of these first.

const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }

function escapeHtml (value) {
  if (value === null || value === undefined) return ''
  return String(value).replace(/[&<>"']/g, (char) => HTML_ESCAPES[char])
}

// Rejects script-bearing schemes, then escapes. Falls back to '#' like the
// original `item.url || '#'`.
const BLOCKED_URL_SCHEMES = ['javascript', 'data', 'vbscript']

function safeUrl (value) {
  const raw = String(value === null || value === undefined ? '' : value).trim()
  if (!raw) return '#'
  if (raw.includes(':')) {
    // Browsers ignore whitespace and control characters inside a scheme, so
    // strip everything that is not a scheme character before comparing.
    const scheme = raw.split(':')[0].replace(/[^A-Za-z0-9.+-]/g, '').toLowerCase()
    if (BLOCKED_URL_SCHEMES.includes(scheme)) return '#'
  }
  return escapeHtml(raw)
}

// Allowlist of class-name characters. `@` and `:` are kept so editors can still
// use responsive utility classes such as `uk-visible@m`.
function safeClassList (value) {
  return String(value || '').replace(/[^A-Za-z0-9 _@:.-]/g, '').trim()
}

// =============================================================================
// Header layout configuration
// =============================================================================

const HEADER_LAYOUTS = [
  'logo-left-nav-left',
  'logo-left-nav-right',
  'logo-left-nav-center',
  'logo-center-split',
  'logo-center-nav-below'
]

// headerAlignment predates headerLayout and is still read when the newer field
// is empty, so existing entries keep rendering as they did.
const LEGACY_ALIGNMENT_LAYOUTS = {
  left: 'logo-left-nav-left',
  right: 'logo-left-nav-right',
  center: 'logo-left-nav-center'
}

const CONTAINER_CLASSES = {
  default: 'uk-container',
  expand: 'uk-container uk-container-expand',
  full: 'site-navbar-full'
}

// Contentful stores friendly names; UIkit's visibility suffixes are @s/@m/@l.
const BREAKPOINT_SUFFIX = { sm: 's', md: 'm', lg: 'l' }

const DROPDOWN_ALIGNMENTS = ['left', 'center', 'right']

// UIkit only ships uk-navbar-dropdown-width-2 through -5.
const MAX_DROPDOWN_COLUMNS = 5

function resolveHeaderLayout (settings) {
  if (HEADER_LAYOUTS.includes(settings.headerLayout)) return settings.headerLayout
  return LEGACY_ALIGNMENT_LAYOUTS[settings.headerAlignment] || 'logo-left-nav-left'
}

function menuItemsOf (menu) {
  const items = (menu || {}).menu
  return Array.isArray(items) ? items.filter(Boolean) : []
}

// =============================================================================
// Menu rendering
// =============================================================================

function childrenOf (item) {
  return Array.isArray(item && item.children) ? item.children.filter(Boolean) : []
}

// A dropdown becomes multi-column as soon as any second-level item has its own
// children, i.e. the menu JSON is three levels deep.
function isMegaMenu (item) {
  return childrenOf(item).some((child) => childrenOf(child).length > 0)
}

function linkAttrs (item) {
  const target = item.openInNewTab ? ' target="_blank" rel="noopener noreferrer"' : ''
  return `href="${safeUrl(item.url)}"${target}`
}

function liClass (item, base) {
  const classes = [base, safeClassList(item.cssClass)].filter(Boolean).join(' ')
  return classes ? ` class="${classes}"` : ''
}

function renderLink (item) {
  return `<a ${linkAttrs(item)}>${escapeHtml(item.title)}</a>`
}

// Levels below a dropdown column render as static indented lists - UIkit styles
// `.uk-nav-sub ul` for exactly this, so nothing gets dropped at any depth.
function renderNavSubTree (items) {
  return items.map((item) => {
    const children = childrenOf(item)
    const sub = children.length ? `<ul class="uk-nav-sub">${renderNavSubTree(children)}</ul>` : ''
    return `<li${liClass(item)}>${renderLink(item)}${sub}</li>`
  }).join('')
}

// A mega-menu column: the second-level item becomes the heading, its own
// children become the column's links.
function renderColumnItems (column) {
  const title = escapeHtml(column.title)
  const heading = safeUrl(column.url) === '#'
    ? `<li class="uk-nav-header">${title}</li>`
    : `<li class="uk-nav-header">${renderLink(column)}</li>`
  return `${heading}${renderNavSubTree(childrenOf(column))}`
}

function renderDropdown (item) {
  const children = childrenOf(item)

  // Two levels, or a single column that would leave an awkwardly narrow drop.
  if (!isMegaMenu(item) || children.length === 1) {
    const body = isMegaMenu(item) ? renderColumnItems(children[0]) : renderNavSubTree(children)
    return `<div class="uk-navbar-dropdown">
            <ul class="uk-nav uk-navbar-dropdown-nav">${body}</ul>
          </div>`
  }

  // More than MAX_DROPDOWN_COLUMNS columns reuse the widest class and wrap onto
  // further rows; `.uk-drop-grid > .uk-grid-margin` handles the spacing.
  const columns = Math.min(children.length, MAX_DROPDOWN_COLUMNS)
  const columnMarkup = children.map((column) => `<div>
                <ul class="uk-nav uk-navbar-dropdown-nav">${renderColumnItems(column)}</ul>
              </div>`).join('')

  return `<div class="uk-navbar-dropdown uk-navbar-dropdown-width-${columns}">
            <div class="uk-drop-grid uk-child-width-1-${columns}" uk-grid>
              ${columnMarkup}
            </div>
          </div>`
}

function renderMenuItems (items) {
  return items.map((item) => {
    if (!childrenOf(item).length) {
      return `<li${liClass(item)}>${renderLink(item)}</li>`
    }
    return `<li${liClass(item, 'uk-parent')}>
          <a ${linkAttrs(item)} aria-haspopup="true">${escapeHtml(item.title)}</a>
          ${renderDropdown(item)}
        </li>`
  }).join('')
}

function renderNavList (items, extraClass) {
  if (!items.length) return ''
  const classes = extraClass ? ` ${extraClass}` : ''
  return `<ul class="uk-navbar-nav${classes}">${renderMenuItems(items)}</ul>`
}

// =============================================================================
// Off-canvas mobile navigation
// =============================================================================

function renderMobileNavItems (items) {
  return items.map((item) => {
    const children = childrenOf(item)
    if (!children.length) {
      return `<li${liClass(item)}>${renderLink(item)}</li>`
    }

    // Each uk-nav instance only owns its own direct children, so nesting the
    // attribute keeps levels below the second collapsible too.
    const nested = children.some((child) => childrenOf(child).length > 0)
    const subAttr = nested ? ' uk-nav="multiple: true"' : ''

    return `<li${liClass(item, 'uk-parent')}>
          ${renderLink(item)}
          <ul class="uk-nav-sub"${subAttr}>${renderMobileNavItems(children)}</ul>
        </li>`
  }).join('')
}

// Rendered as a sibling of <header>, never inside it: uk-sticky makes the
// header `position: fixed` and the dropbar is injected into the same subtree.
function renderOffcanvasNav (primaryItems, secondaryItems) {
  const divider = primaryItems.length && secondaryItems.length ? '<li class="uk-nav-divider"></li>' : ''

  return `
    <div id="site_offcanvas_nav" uk-offcanvas="overlay: true; mode: slide">
      <div class="uk-offcanvas-bar">
        <button class="uk-offcanvas-close" type="button" uk-close aria-label="Close menu"></button>
        <ul class="uk-nav uk-nav-default uk-nav-parent-icon" uk-nav="multiple: true">
          ${renderMobileNavItems(primaryItems)}
          ${divider}
          ${renderMobileNavItems(secondaryItems)}
        </ul>
      </div>
    </div>
  `
}

// =============================================================================
// Header
// =============================================================================

function renderLogo (settings) {
  const title = escapeHtml(settings.title || 'Logo')
  return `<a class="uk-navbar-item uk-logo" href="/" aria-label="Back to Home">
            <img src="/assets/images/logo.svg" alt="${title}" class="logo-image" width="150" height="36" onerror="this.style.display='none'; this.nextElementSibling.style.display='block';">
            <span class="logo-text" style="display: none;">${title}</span>
          </a>`
}

function serializeUkOptions (options) {
  return Object.keys(options)
    .filter((key) => options[key] !== undefined && options[key] !== null && options[key] !== '')
    .map((key) => `${key}: ${options[key]}`)
    .join('; ')
}

function buildNavbarAttr (settings, flags) {
  const align = DROPDOWN_ALIGNMENTS.includes(settings.headerDropdownAlign) ? settings.headerDropdownAlign : 'left'

  const options = {
    mode: settings.headerDropdownHover !== false ? 'hover' : 'click',
    animation: settings.headerDropdownAnimation || 'uk-animation-slide-top-small',
    align: align,
    duration: Number.isFinite(settings.headerDropdownDuration) ? settings.headerDropdownDuration : 200,
    'delay-hide': Number.isFinite(settings.headerDropdownDelayHide) ? settings.headerDropdownDelayHide : 800
  }

  if (flags.dropbar) {
    options.dropbar = true
    options['dropbar-anchor'] = '!.uk-navbar-container'
    // Without this the dropbar surface sits on a see-through bar.
    if (flags.transparent) options['dropbar-transparent-mode'] = 'remove'
  }

  return `uk-navbar="${escapeHtml(serializeUkOptions(options))}"`
}

// Used by logo-center-split when no separate right-hand menu is configured.
// An editor can force the break point with a `nav-split` cssClass.
function splitForCenter (items) {
  const marked = items.findIndex((item) => safeClassList(item.cssClass).split(/\s+/).includes('nav-split'))
  const cut = marked > 0 ? marked : Math.ceil(items.length / 2)
  return [items.slice(0, cut), items.slice(cut)]
}

function renderHeader (settings) {
  const layout = resolveHeaderLayout(settings)
  const isSticky = settings.headerSticky !== false
  const transparent = settings.headerTransparent === true
  const dropbar = settings.headerDropbar === true

  const breakpoint = BREAKPOINT_SUFFIX[settings.headerMobileBreakpoint] || 'm'
  const desktopOnly = `uk-visible@${breakpoint}`
  const mobileOnly = `uk-hidden@${breakpoint}`

  let primaryItems = menuItemsOf(settings.headerMenu)
  let secondaryItems = menuItemsOf(settings.headerMenuRight)

  // A centered logo needs something on both sides, so halve a single menu when
  // no dedicated right-hand menu is set.
  if (layout === 'logo-center-split' && !secondaryItems.length) {
    const halves = splitForCenter(primaryItems)
    primaryItems = halves[0]
    secondaryItems = halves[1]
  }

  const hasMenu = primaryItems.length > 0 || secondaryItems.length > 0

  const navbarAttr = buildNavbarAttr(settings, { dropbar: dropbar, transparent: transparent })
  const containerClass = CONTAINER_CLASSES[settings.headerContainerWidth] || CONTAINER_CLASSES.default

  const stickyAttr = isSticky
    ? ` uk-sticky="sel-target: .uk-navbar-container; cls-active: uk-navbar-sticky${transparent ? '; cls-inactive: uk-navbar-transparent uk-light' : ''}"`
    : ''
  const navClass = `uk-navbar-container${transparent ? ' uk-navbar-transparent uk-light' : ''}`

  const toggle = hasMenu
    ? `<a class="uk-navbar-toggle ${mobileOnly}" href="#site_offcanvas_nav" uk-toggle uk-navbar-toggle-icon aria-label="Open menu"></a>`
    : ''
  const toggleGroup = toggle ? `<div class="uk-navbar-right">${toggle}</div>` : ''

  const primaryNav = renderNavList(primaryItems, desktopOnly)
  const secondaryNav = renderNavList(secondaryItems, desktopOnly)

  let navbarContent

  switch (layout) {
    case 'logo-left-nav-right':
      navbarContent = `<div ${navbarAttr}>
          <div class="uk-navbar-left">
            ${renderLogo(settings)}
          </div>
          <div class="uk-navbar-right">
            ${primaryNav}
            ${secondaryNav}
            ${toggle}
          </div>
        </div>`
      break

    case 'logo-left-nav-center':
      navbarContent = `<div ${navbarAttr}>
          <div class="uk-navbar-left">
            ${renderLogo(settings)}
          </div>
          <div class="uk-navbar-center">
            ${primaryNav}
          </div>
          <div class="uk-navbar-right">
            ${secondaryNav}
            ${toggle}
          </div>
        </div>`
      break

    case 'logo-center-split':
      navbarContent = `<div ${navbarAttr}>
          <div class="uk-navbar-center">
            ${primaryItems.length ? `<div class="uk-navbar-center-left">${primaryNav}</div>` : ''}
            ${renderLogo(settings)}
            ${secondaryItems.length ? `<div class="uk-navbar-center-right">${secondaryNav}</div>` : ''}
          </div>
          ${toggleGroup}
        </div>`
      break

    case 'logo-center-nav-below':
      // Only the row that holds the dropdowns gets the uk-navbar component -
      // two instances would each try to insert a dropbar into the same nav.
      navbarContent = `<div class="uk-navbar">
          <div class="uk-navbar-center">
            ${renderLogo(settings)}
          </div>
          <div class="uk-navbar-right">
            ${secondaryNav}
            ${toggle}
          </div>
        </div>
        ${primaryItems.length ? `<div class="uk-navbar site-navbar-row-nav ${desktopOnly}" ${navbarAttr}>
          <div class="uk-navbar-center">
            ${renderNavList(primaryItems)}
          </div>
        </div>` : ''}`
      break

    default:
      // logo-left-nav-left
      navbarContent = `<div ${navbarAttr}>
          <div class="uk-navbar-left">
            ${renderLogo(settings)}
            ${primaryNav}
          </div>
          <div class="uk-navbar-right">
            ${secondaryNav}
            ${toggle}
          </div>
        </div>`
  }

  return `
    <header id="site_header"${stickyAttr}>
      <nav class="${navClass}">
        <div class="${containerClass}">
          ${navbarContent}
        </div>
      </nav>
    </header>
    ${hasMenu ? renderOffcanvasNav(primaryItems, secondaryItems) : ''}
  `
}

function renderHead (pageItem, settings) {
  const title = (pageItem && pageItem.seoTitle) || settings.defaultSeoTitle || 'Document'
  const description = (pageItem && pageItem.seoDescription) || settings.defaultSeoDescription || ''
  const customStyles = settings.customStyles ? `<style>${settings.customStyles}</style>` : ''

  return `
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="algolia-site-verification" content="DCB6F61F6CDE4E2F" />
    <title>${title}</title>
    <meta name="description" content="${description}">
    <link rel="icon" href="/favicon.ico" type="image/x-icon">
    <link rel="apple-touch-icon" href="/apple-icon.png">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Lato:wght@400;700&family=PT+Serif:wght@700&display=swap">
    <style>
      body:not(.loaded) { visibility: hidden; }
    </style>
    ${customStyles}
  `
}

function renderFooter (settings) {
  const menuItems = menuItemsOf(settings.footerMenu)
  const currentYear = new Date().getFullYear()
  const siteTitle = escapeHtml(settings.title || 'All rights reserved.')

  let menuMarkup = ''
  if (menuItems.length > 0) {
    menuMarkup = `
      <ul class="uk-subnav uk-subnav-divider uk-flex-center">
        ${menuItems.map(item => `
          <li${liClass(item)}>${renderLink(item)}</li>
        `).join('')}
      </ul>
    `
  }

  return `
    <footer id="site_footer" class="uk-section uk-section-muted">
      <div class="uk-container">
        ${menuMarkup}
        <div class="uk-text-center uk-margin-top">
          <small>&copy;<span id="copyright_date">${currentYear}</span> ${siteTitle}</small>
        </div>
      </div>
    </footer>
  `
}

export default async (request, context) => {
  const reqUrl = new URL(request.url)

  // If request is for asset, return asset
  if (reqUrl.pathname.includes('.')) {
    return
  }

  const res = await context.next(request, { sendConditionalRequest: true })

  // If the response is a 304, it’s cached in the client and we can return it
  if (res.status === 304) {
    return res
  }

  let responseBody
  let siteSettings = {}
  let pageItem = null

  // Fetch page and global site settings from Contentful
  try {
    const urlObj = new URL(request.url)
    const variables = { slug: urlObj.pathname }
    const url = `https://graphql.contentful.com/content/v1/spaces/${Netlify.env.get('CONTENTFUL_SPACE')}/environments/${Netlify.env.get('CONTENTFUL_ENVIRONMENT')}`
    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${Netlify.env.get('CONTENTFUL_TOKEN')}`
    }
    const isPreview = Netlify.env.get('CONTENTFUL_PREVIEW') === 'true'
    const query = `query pageAndSettingsQuery($slug: String!) {
            pageCollection(where: { slug: $slug }, limit: 1, preview: ${isPreview}) {
                items {
                    sys {
                        id
                    }
                    slug
                    seoTitle
                    seoDescription
                    seoText{
                        title
                        copy
                    }
                }
            }
            siteSettingsCollection(limit: 1, preview: ${isPreview}) {
                items {
                    sys {
                        id
                    }
                    title
                    defaultSeoTitle
                    defaultSeoDescription
                    customScripts
                    customStyles
                    headerSticky
                    headerAlignment
                    headerLayout
                    headerContainerWidth
                    headerMobileBreakpoint
                    headerTransparent
                    headerDropbar
                    headerDropdownHover
                    headerDropdownAnimation
                    headerDropdownAlign
                    headerDropdownDuration
                    headerDropdownDelayHide
                    headerMenu {
                        sys {
                            id
                        }
                        menuTitle
                        menu
                    }
                    headerMenuRight {
                        sys {
                            id
                        }
                        menuTitle
                        menu
                    }
                    footerMenu {
                        sys {
                            id
                        }
                        menuTitle
                        menu
                    }
                }
            }
        }`

    const response = await fetch(url, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify({ query: query, variables: variables })
    })

    if (response.ok) {
      const responseData = await response.json()
      // Contentful returns HTTP 200 with a null `data` when the query asks for a
      // field the environment does not have yet, which would otherwise silently
      // render every page with a default, menu-less header.
      if (responseData.errors) {
        console.error('Contentful GraphQL errors:', JSON.stringify(responseData.errors))
      }
      pageItem = responseData.data?.pageCollection?.items?.[0]
      siteSettings = responseData.data?.siteSettingsCollection?.items?.[0] || {}
    }

    if (pageItem) {
      responseBody = `<!DOCTYPE html>
            <html lang="en">
            <head>
                ${renderHead(pageItem, siteSettings)}
            </head>
            <body>
                ${renderHeader(siteSettings)}
                <main uk-height-viewport>
                    <div id="loading" class="uk-flex uk-flex-center uk-flex-middle" uk-height-viewport>
                        <span uk-spinner="ratio: 3"></span>
                    </div>
                </main>
                <section class="uk-section">
                    <div id="seo_text" class="uk-container uk-text-small">
                        ${pageItem.seoText !== null ? pageItem.seoText.copy : ''}
                    </div>
                </section>
                ${renderFooter(siteSettings)}
                <script src="/js/theme-bundle.js"></script>
                ${siteSettings.customScripts || ''}
            </body>
            </html>`
      return new Response(responseBody, { status: response.status, statusText: response.statusText, headers: { 'content-type': 'text/html' } })
    } else {
      throw new TypeError('404 Not Found')
    }
  } catch (error) {
    console.error(error)

    // Render error page using siteSettings if retrieved, otherwise default fallback values
    const errorStatus = error.message.includes('404') ? 404 : 500
    const errorStatusText = error.message.includes('404') ? 'Not Found' : 'Internal Server Error'

    responseBody = `<!DOCTYPE html>
        <html lang="en">
        <head>
            ${renderHead(null, siteSettings)}
        </head>
        <body>
            ${renderHeader(siteSettings)}
            <main class="uk-flex uk-flex-center uk-flex-middle" style="min-height: 100vh;">
                <h1 class="uk-text-center">${errorStatus} ${errorStatusText}</h1>
            </main>
            ${renderFooter(siteSettings)}
            <script src="/js/theme-bundle.js"></script>
            ${siteSettings.customScripts || ''}
        </body>
        </html>`
    return new Response(responseBody, { status: errorStatus, statusText: errorStatusText, headers: { 'content-type': 'text/html' } })
  }
}
