// =============================================================================
// Footer
// =============================================================================
//
// Figma: Global / Footer (node 2316:2134). Two variants:
//
//   Standard  Logo, tagline, newsletter signup, social row, four link columns,
//             then a rule with copyright and legal links. Desktop 586px.
//   Simple    Copyright and legal links only. Desktop 108px.
//
// The newsletter form is rendered only when `newsletterActionUrl` is set in site
// settings. There is no form endpoint in this project yet, and a signup field
// that silently does nothing is worse than no field at all.
//
// =============================================================================

import { attrs, escapeHtml, safeUrl } from '../html.js'
import { itemsOf, renderLink, renderMenuColumn } from './menu.js'

const VARIANTS = ['Standard', 'Simple']

function renderLegal (settings) {
  const items = itemsOf(settings.footerLegalMenu)
  const year = settings.copyrightYear || new Date().getUTCFullYear()
  const owner = settings.title || 'Sleep Doctor'

  const links = items.length
    ? `<ul class="sd-footer__legal-list">
        ${items.map((item) => `<li>${renderLink(item, 'sd-footer__legal-link')}</li>`).join('')}
      </ul>`
    : ''

  return `<div class="sd-footer__legal">
      <p class="sd-footer__copyright">&copy; ${escapeHtml(year)} ${escapeHtml(owner)}. All rights reserved.</p>
      ${links}
    </div>`
}

function renderSocial (settings) {
  const items = itemsOf(settings.footerSocialMenu)
  if (!items.length) return ''

  // Icons are not available as assets yet, so these render as text links. That
  // is a downgrade from the Figma design, which shows icon buttons — noted in
  // docs rather than faked with placeholder glyphs.
  return `<ul class="sd-footer__social" aria-label="Social media">
      ${items.map((item) => `<li>${renderLink(item, 'sd-footer__social-link')}</li>`).join('')}
    </ul>`
}

function renderNewsletter (settings) {
  if (!settings.newsletterActionUrl) return ''

  const heading = settings.newsletterHeading || 'Join our mailing list'

  return `<form class="sd-footer__newsletter" method="post"${attrs({ action: safeUrl(settings.newsletterActionUrl) })}>
      <div class="sd-field">
        <div class="sd-field__label-row">
          <label class="sd-field__label" for="sd_newsletter_email">${escapeHtml(heading)}</label>
        </div>
        <input class="sd-field__control" id="sd_newsletter_email" name="email" type="email"
               autocomplete="email" required placeholder="you@example.com">
      </div>
      <button class="sd-button sd-button--medium sd-button--narrow sd-button--green" type="submit">Sign up</button>
    </form>`
}

function renderColumns (settings) {
  const menus = (settings.footerMenuColumnsCollection?.items || []).filter(Boolean)
  if (!menus.length) return ''

  return `<div class="sd-footer__columns">
      ${menus.map(renderMenuColumn).join('')}
    </div>`
}

export function renderFooter (settings) {
  const variant = VARIANTS.includes(settings.footerVariant) ? settings.footerVariant : 'Standard'

  if (variant === 'Simple') {
    return `<footer class="sd-footer sd-footer--simple" id="site_footer">
        <div class="sd-footer__inner">
          ${renderLegal(settings)}
        </div>
      </footer>`
  }

  const tagline = settings.footerTagline
    ? `<p class="sd-footer__tagline">${escapeHtml(settings.footerTagline)}</p>`
    : ''

  return `<footer class="sd-footer sd-footer--standard" id="site_footer">
      <div class="sd-footer__inner">
        <div class="sd-footer__upper">
          <div class="sd-footer__brand">
            <a class="sd-footer__logo" href="/"${attrs({ 'aria-label': `${settings.title || 'Sleep Doctor'} — home` })}>
              <img ${attrs({
    src: '/assets/images/logo.svg',
    alt: settings.title || 'Sleep Doctor',
    width: 150,
    height: 36,
    loading: 'lazy',
    decoding: 'async'
  }).trim()}>
            </a>
            ${tagline}
            ${renderNewsletter(settings)}
            ${renderSocial(settings)}
          </div>
          ${renderColumns(settings)}
        </div>
        ${renderLegal(settings)}
      </div>
    </footer>`
}
