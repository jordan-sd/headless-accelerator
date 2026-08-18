// =============================================================================
// Header
// =============================================================================
//
// Figma: Global / Header (node 2186:2905). Two of its three variants are built:
//
//   Navigation   Top bar (support + promo) over a main nav row. Desktop 130px.
//   Simple       Main nav row only. Desktop 62px, mobile 58px.
//
// Simple+Cart is deliberately not built. Figma's header also shows search, user
// account and cart controls; those need Commerce Tools and a search provider,
// neither of which is integrated. Rendering dead icons would look finished and
// behave broken, so they are omitted until there is something behind them.
//
// =============================================================================

import { attrs, escapeHtml, safeUrl } from '../html.js'
import { itemsOf, renderNavRow, renderNavTree } from './menu.js'

const VARIANTS = ['Navigation', 'Simple']

function renderLogo (settings) {
  const title = settings.title || 'Sleep Doctor'

  return `<a class="sd-header__logo" href="/"${attrs({ 'aria-label': `${title} — home` })}>
      <img ${attrs({
    src: '/assets/images/logo.svg',
    alt: title,
    width: 150,
    height: 36,
    // The logo is the first thing painted and never below the fold.
    loading: 'eager',
    decoding: 'sync'
  }).trim()}>
    </a>`
}

// Top bar: an editorial support line on the left, a promo line on the right.
// Both optional — with neither set the bar is not rendered at all rather than
// leaving a 50px band of brand colour with nothing in it.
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
      <div class="sd-header__top-bar-inner">
        ${supportMarkup}
        ${promoMarkup}
      </div>
    </div>`
}

export function renderHeader (settings) {
  const variant = VARIANTS.includes(settings.headerVariant) ? settings.headerVariant : 'Navigation'

  const primary = itemsOf(settings.headerMenu)
  const secondary = itemsOf(settings.headerMenuRight)
  const hasMenu = primary.length > 0 || secondary.length > 0

  const topBar = variant === 'Navigation' ? renderTopBar(settings) : ''

  // The toggle controls the off-canvas panel by id, and starts collapsed. If
  // there is no menu there is nothing to toggle.
  const toggle = hasMenu
    ? `<button class="sd-header__toggle" type="button" data-behaviour="offcanvas-toggle"
          aria-expanded="false" aria-controls="sd_offcanvas" aria-label="Open menu">
        <span class="sd-header__toggle-bar" aria-hidden="true"></span>
        <span class="sd-header__toggle-bar" aria-hidden="true"></span>
        <span class="sd-header__toggle-bar" aria-hidden="true"></span>
      </button>`
    : ''

  const nav = hasMenu
    ? `<nav class="sd-header__nav" aria-label="Main">
        ${renderNavRow(primary, 'sd-nav')}
        ${renderNavRow(secondary, 'sd-nav')}
      </nav>`
    : ''

  const offcanvas = hasMenu
    ? `<div class="sd-offcanvas" id="sd_offcanvas" data-behaviour="offcanvas" hidden>
        <div class="sd-offcanvas__panel" role="dialog" aria-modal="true" aria-label="Menu">
          <button class="sd-offcanvas__close" type="button" data-behaviour="offcanvas-close" aria-label="Close menu">&times;</button>
          <nav aria-label="Main, mobile">
            ${renderNavTree(primary)}
            ${renderNavTree(secondary)}
          </nav>
        </div>
      </div>`
    : ''

  return `<header class="sd-header sd-header--${variant.toLowerCase()}" id="site_header">
      ${topBar}
      <div class="sd-header__main">
        <div class="sd-header__main-inner">
          ${renderLogo(settings)}
          ${nav}
          ${toggle}
        </div>
      </div>
    </header>
    ${offcanvas}`
}
