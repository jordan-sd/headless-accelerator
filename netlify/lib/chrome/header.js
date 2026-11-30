// =============================================================================
// Header
// =============================================================================
//
// Figma: Global / Header (node 2186:2905). Two of its three variants are built:
//
//   Navigation   Desktop 2316:2046 (1440x130): a 50px brand top bar (support
//                line left, promo line centred) over an 80px nav row with the
//                two menus at opposite ends and the logo centred between them.
//                Mobile 2316:2085 (390x130): three stacked bands — support
//                (30px), promo (36px), and a 64px row of menu toggle + logo.
//   Simple       Desktop 2254:4182 (1440x62) / mobile 2254:4175 (390x58): the
//                logo, centred, and nothing else. No nav, no toggle, no
//                off-canvas panel.
//
// Simple+Cart is deliberately not built. Figma's header also shows a search
// pill, Log In, account and cart controls; those need Commerce Tools and a
// search provider, neither of which is integrated. Rendering dead icons would
// look finished and behave broken, so they are omitted until there is something
// behind them.
//
// =============================================================================

import { attrs, escapeHtml, safeUrl } from '../html.js'
import { itemsOf, renderNavRow, renderNavTree } from './menu.js'

const VARIANTS = ['Navigation', 'Simple']

// Figma component 4:1199 ("Menu icon"), exported as SVG. The 48-unit viewBox is
// the 2x export; drawn at 24x24 it is the 16x14 glyph Figma places. Filled with
// currentColor so the button's `color` drives it.
const MENU_ICON = `<svg class="sd-header__icon" width="24" height="24" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
          <path fill="currentColor" d="M8 12C8 10.8954 8.89543 10 10 10H38C39.1046 10 40 10.8954 40 12C40 13.1046 39.1046 14 38 14H10C8.89543 14 8 13.1046 8 12Z"/>
          <path fill="currentColor" d="M8 24C8 22.8954 8.89543 22 10 22H38C39.1046 22 40 22.8954 40 24C40 25.1046 39.1046 26 38 26H10C8.89543 26 8 25.1046 8 24Z"/>
          <path fill="currentColor" d="M10 34C8.89543 34 8 34.8954 8 36C8 37.1046 8.89543 38 10 38H38C39.1046 38 40 37.1046 40 36C40 34.8954 39.1046 34 38 34H10Z"/>
        </svg>`

// Figma draws no open off-canvas state, so there is no close icon in the file.
// This is the menu glyph's own geometry (same 4-unit rounded stroke, same
// 48-unit grid) crossed, so the two controls read as a pair.
const CLOSE_ICON = `<svg class="sd-offcanvas__icon" width="24" height="24" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
            <path fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" d="M12 12L36 36M36 12L12 36"/>
          </svg>`

// The same two-colour asset (Primary/80 with a Primary/40 moon) serves every
// variant. width/height are the desktop Navigation size and only reserve the
// aspect ratio; CSS sets the rendered size per variant and viewport.
function renderLogo (settings, variant) {
  const title = settings.title || 'Sleep Doctor'
  const [width, height] = variant === 'Simple' ? [124, 30] : [151, 36]

  return `<a class="sd-header__logo" href="/"${attrs({ 'aria-label': `${title} — home` })}>
          <img ${attrs({
    src: '/assets/images/logo.svg',
    alt: title,
    width,
    height,
    // The logo is the first thing painted and never below the fold.
    loading: 'eager',
    decoding: 'sync'
  }).trim()}>
        </a>`
}

// Top bar: an editorial support line and a promo line. Each is optional and
// each is its own band on mobile, so an empty one leaves no empty band behind.
// With neither set the bar is not rendered at all.
function renderTopBar (settings) {
  const support = settings.headerSupportText
  const promo = settings.headerPromoText

  if (!support && !promo) return ''

  const supportMarkup = support
    ? (settings.headerSupportLink
      ? `<a class="sd-header__support" href="${safeUrl(settings.headerSupportLink)}">${escapeHtml(support)}</a>`
      : `<p class="sd-header__support">${escapeHtml(support)}</p>`)
    : ''

  const promoMarkup = promo ? `<p class="sd-header__promo">${escapeHtml(promo)}</p>` : ''

  return `<div class="sd-header__top-bar">
      ${supportMarkup}
      ${promoMarkup}
    </div>`
}

function renderSimple (settings) {
  return `<header class="sd-header sd-header--simple" id="site_header">
      <div class="sd-header__main">
        ${renderLogo(settings, 'Simple')}
      </div>
    </header>`
}

function renderNavigation (settings) {
  const primary = itemsOf(settings.headerMenu)
  const secondary = itemsOf(settings.headerMenuRight)
  const hasMenu = primary.length > 0 || secondary.length > 0

  // The toggle controls the off-canvas panel by id, and starts collapsed. If
  // there is no menu there is nothing to toggle.
  const toggle = hasMenu
    ? `<button class="sd-header__toggle" type="button" data-behaviour="offcanvas-toggle"
          aria-expanded="false" aria-controls="sd_offcanvas" aria-label="Open menu">
        ${MENU_ICON}
      </button>`
    : ''

  // Each menu is wrapped so it keeps its own grid column even when the other is
  // empty: Figma pins Categories to the left edge and Learn to the right.
  const nav = hasMenu
    ? `<nav class="sd-header__nav" aria-label="Main">
        <div class="sd-header__nav-start">${renderNavRow(primary, 'sd-nav')}</div>
        <div class="sd-header__nav-end">${renderNavRow(secondary, 'sd-nav')}</div>
      </nav>`
    : ''

  const offcanvas = hasMenu
    ? `<div class="sd-offcanvas" id="sd_offcanvas" data-behaviour="offcanvas" hidden>
        <div class="sd-offcanvas__panel" role="dialog" aria-modal="true" aria-label="Menu">
          <button class="sd-offcanvas__close" type="button" data-behaviour="offcanvas-close" aria-label="Close menu">
            ${CLOSE_ICON}
          </button>
          <nav aria-label="Main, mobile">
            ${renderNavTree(primary)}
            ${renderNavTree(secondary)}
          </nav>
        </div>
      </div>`
    : ''

  return `<header class="sd-header sd-header--navigation" id="site_header">
      ${renderTopBar(settings)}
      <div class="sd-header__main">
        ${toggle}
        ${renderLogo(settings, 'Navigation')}
        ${nav}
      </div>
    </header>
    ${offcanvas}`
}

export function renderHeader (settings) {
  const variant = VARIANTS.includes(settings.headerVariant) ? settings.headerVariant : 'Navigation'
  return variant === 'Simple' ? renderSimple(settings) : renderNavigation(settings)
}
