// =============================================================================
// Footer
// =============================================================================
//
// Figma: Global / Footer (node 2316:2134). Two variants, each with a desktop
// and a mobile frame:
//
//   Standard  2316:2501 / 2316:2414. Light logo, newsletter signup, social
//             icon row, up to four link columns, then a rule over the copyright
//             and legal links. The link columns become an accordion on mobile.
//   Simple    2316:2611 / 2316:2631. Logo mark and copyright, then the legal
//             links. One row on desktop, centred stack on mobile.
//
// The newsletter *form* is rendered only when `newsletterActionUrl` is set in
// site settings. There is no form endpoint in this project yet, and a signup
// field that silently does nothing is worse than no field at all. The title
// (`newsletterHeading`) and description (`footerTagline`) render regardless.
//
// The accordion is progressive enhancement: the server renders each column as a
// plain heading over a visible list, which is correct with no JavaScript at any
// width. The toggle button ships `hidden`; the `footer-accordion` behaviour in
// src/app.js reveals it below the type breakpoint and collapses the lists.
//
// =============================================================================

import { attrs, classNames, escapeHtml, safeClassList, safeUrl } from '../html.js'
import { itemsOf, linkAttrs } from './menu.js'
import { arrowRight, chevronDown, socialIcon, socialIconKey } from './icons.js'

const VARIANTS = ['Standard', 'Simple']

const siteName = (settings) => settings.title || 'Sleep Doctor'

// -- Copyright
//
// `copyrightText` is an editor field (migration 50) because Figma draws two
// different lines — "© 2026 Sleep Doctor. All rights reserved." on Standard and
// "©2026 Sleep Doctor LLC" on Simple — and a legal entity name does not belong
// in code. Empty falls back to the current year and the site title.
function copyright (settings) {
  const text = settings.copyrightText ||
    `© ${new Date().getUTCFullYear()} ${siteName(settings)}. All rights reserved.`
  return `<p class="sd-footer__copyright">${escapeHtml(text)}</p>`
}

// -- Logo
//
// The light two-tone wordmark and mark (white swoosh and letters, Primary/30
// moon), exported from Figma 2316:2505 and 2316:2613. The footer sits at the
// bottom of every page, so the image is lazy and carries its dimensions.
function logo (settings, { src, width, height, className }) {
  const img = attrs({ class: className, src, alt: `${siteName(settings)} home`, width, height, loading: 'lazy', decoding: 'async' })
  return `<a class="sd-footer__logo" href="/"><img${img}></a>`
}

// -- Legal links
//
// `highlight` in an item's cssClass gives the Tertiary/30
// treatment Figma draws on "*Medical Disclaimers". Figma underlines the words
// but not the leading asterisk, so a leading `*` is split into its own
// inline-block span, which a parent's text-decoration does not propagate into.
function legalLink (item) {
  const editorClasses = safeClassList(item.cssClass)
  const isHighlight = editorClasses.split(/\s+/).includes('highlight')
  const title = String(item.title ?? '')
  const marked = isHighlight && title.startsWith('*')

  const label = marked
    ? `<span class="sd-footer__legal-mark">*</span>${escapeHtml(title.slice(1))}`
    : escapeHtml(title)

  return `<a class="${classNames('sd-footer__legal-link', isHighlight && 'sd-footer__legal-link--highlight', editorClasses)}"${linkAttrs(item)}>${label}</a>`
}

function legalList (settings) {
  const items = itemsOf(settings.footerLegalMenu)
  if (!items.length) return ''

  return `<nav class="sd-footer__legal-nav"${attrs({ 'aria-label': settings.footerLegalMenu?.menuTitle || 'Legal' })}>
      <ul class="sd-footer__legal-list">${items.map((item) => `<li>${legalLink(item)}</li>`).join('')}</ul>
    </nav>`
}

// -- Social
//
// The menu item's cssClass names the icon: facebook, x (or twitter), youtube,
// instagram, tiktok. The glyph is decorative and the item title is the link's
// accessible name. An item with no recognised key falls back to a text link
// rather than an empty circle.
function socialLink (item) {
  const key = socialIconKey(safeClassList(item.cssClass))

  if (!key) {
    return `<a class="sd-footer__social-link sd-footer__social-link--text"${linkAttrs(item)}>${escapeHtml(item.title)}</a>`
  }

  return `<a class="sd-footer__social-link"${linkAttrs(item)}>${socialIcon(key, 'sd-footer__social-icon')}<span class="sr-only">${escapeHtml(item.title)}</span></a>`
}

function social (settings) {
  const items = itemsOf(settings.footerSocialMenu)
  if (!items.length) return ''

  return `<ul class="sd-footer__social"${attrs({ 'aria-label': settings.footerSocialMenu?.menuTitle || 'Social media' })}>
      ${items.map((item) => `<li>${socialLink(item)}</li>`).join('')}
    </ul>`
}

// -- Newsletter
//
// Figma draws no visible label — the title above the field does that job for
// sighted users — so the label is visually hidden. It names the field itself
// ("Email address"), not the marketing title, which says nothing about what
// to type.
function newsletterForm (settings) {
  if (!settings.newsletterActionUrl) return ''

  const label = 'Email address'

  // safeUrl() both scheme-checks and escapes, so it is interpolated directly
  // rather than through attrs(), which would escape a second time.
  return `<form class="sd-footer__form" method="post" action="${safeUrl(settings.newsletterActionUrl)}">
      <label class="sr-only" for="sd_footer_email">${escapeHtml(label)}</label>
      <input class="sd-footer__input" id="sd_footer_email" name="email" type="email"
             autocomplete="email" required placeholder="Your email address">
      <button class="sd-button sd-button--medium sd-button--white sd-button--narrow sd-button--icon-right sd-footer__subscribe" type="submit">Subscribe${arrowRight('sd-footer__subscribe-icon')}</button>
    </form>`
}

function newsletter (settings) {
  const title = settings.newsletterHeading
    ? `<h2 class="sd-footer__title">${escapeHtml(settings.newsletterHeading)}</h2>`
    : ''
  const description = settings.footerTagline
    ? `<p class="sd-footer__description">${escapeHtml(settings.footerTagline)}</p>`
    : ''
  const intro = title || description ? `<div class="sd-footer__intro">${title}${description}</div>` : ''
  const form = newsletterForm(settings)

  if (!intro && !form) return ''
  return `<div class="sd-footer__newsletter">${intro}${form}</div>`
}

// -- Link columns
//
// Each column is a heading over a list. The heading holds two renderings of the
// title, and exactly one is ever displayed, so there is never a duplicate in
// the accessibility tree:
//
//   .sd-footer__toggle        A <button> for the mobile accordion. Rendered
//                             `hidden`; the behaviour script reveals it, so with
//                             no JavaScript it does not exist for anybody.
//   .sd-footer__column-label  Plain text. Shown on desktop, and on mobile
//                             whenever the toggle is still hidden.
//
// The button sits inside the heading, which is the APG accordion pattern: the
// column stays navigable by heading either way. The links are never duplicated.
function column (menu, index) {
  const items = itemsOf(menu)
  if (!items.length) return ''

  const listId = `sd_footer_links_${index}`
  const title = menu.menuTitle ? escapeHtml(menu.menuTitle) : ''

  const heading = title
    ? `<h2 class="sd-footer__column-title">
        <button class="sd-footer__toggle" type="button" aria-expanded="true"${attrs({ 'aria-controls': listId })} hidden><span>${title}</span>${chevronDown('sd-footer__chevron')}</button>
        <span class="sd-footer__column-label">${title}</span>
      </h2>`
    : ''

  const links = items.map((item) =>
    `<li><a class="${classNames('sd-footer__link', safeClassList(item.cssClass))}"${linkAttrs(item)}>${escapeHtml(item.title)}</a></li>`
  ).join('')

  return `<div class="sd-footer__column">
      ${heading}
      <ul class="sd-footer__links"${attrs({ id: listId })}>${links}</ul>
    </div>`
}

function columns (settings) {
  const menus = (settings.footerMenuColumnsCollection?.items || []).filter(Boolean)
  const rendered = menus.map(column).filter(Boolean)
  if (!rendered.length) return ''

  return `<nav class="sd-footer__columns" aria-label="Footer" data-behaviour="footer-accordion">${rendered.join('')}</nav>`
}

// -- Variants

function renderSimple (settings) {
  return `<footer class="sd-footer sd-footer--simple" id="site_footer">
      <div class="sd-footer__inner">
        <div class="sd-footer__identity">
          ${logo(settings, { src: '/assets/images/logo-mark-light.svg', width: 60, height: 60, className: 'sd-footer__mark' })}
          ${copyright(settings)}
        </div>
        ${legalList(settings)}
      </div>
    </footer>`
}

function renderStandard (settings) {
  return `<footer class="sd-footer sd-footer--standard" id="site_footer">
      <div class="sd-footer__inner">
        <div class="sd-footer__upper">
          <div class="sd-footer__brand">
            <div class="sd-footer__signup">
              ${logo(settings, { src: '/assets/images/logo-light.svg', width: 140, height: 36, className: 'sd-footer__wordmark' })}
              ${newsletter(settings)}
            </div>
            ${social(settings)}
          </div>
          ${columns(settings)}
        </div>
        <div class="sd-footer__legal">
          ${copyright(settings)}
          ${legalList(settings)}
        </div>
      </div>
    </footer>`
}

export function renderFooter (settings) {
  const variant = VARIANTS.includes(settings.footerVariant) ? settings.footerVariant : 'Standard'
  return variant === 'Simple' ? renderSimple(settings) : renderStandard(settings)
}
