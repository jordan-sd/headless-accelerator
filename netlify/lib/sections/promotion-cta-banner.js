// =============================================================================
// Promotion / CTA Banner
// =============================================================================
//
// Figma: Promotion / CTA Banner (node 4239:3567). An inset rounded band holding
// a short run of copy and exactly one button. Two treatments, drawn as four
// independent frames rather than a component set:
//
//   Simple      1440 4239:3494 / 390 4239:3534 — one line of copy on a
//               Primary/80 pill, orange button.
//   Multi Text  1440 4239:3495 / 390 4239:3517 — a small bold title, a large
//               gradient offer line and a footnote on a Primary/90 panel,
//               white button.
//
// The desktop/mobile pair is not a field and not a variant: every difference
// between the two drawings of a treatment is responsive, and all of it lives in
// src/scss/sections/_promotion-cta-banner.scss.
//
// Content type: promotionCtaBanner (contentful-migrations/45_promotionCtaBanner.js).
// Editor docs: docs/promotion-cta-banner-usage.md.
//
// Editors must set the parent section to Width = Full Bleed: Simple's desktop
// cap is 1120px, which is wider than the 960px container, so Contained would
// squeeze the pill narrower than the design. The 16px gutter the section needs
// on a phone is what .sd-section__inner--full already carries.
//
// Static: no state is drawn on either banner and every interactive state belongs
// to the button, which _buttons.scss already implements. So there is no
// behaviour and no entry in the src/app.js registry.
//
// =============================================================================

import { classNames, escapeHtml, inspect, safeUrl, variant } from '../html.js'

export const contentType = 'PromotionCtaBanner'

export const fragment = `
  fragment promotionCtaBannerFields on PromotionCtaBanner {
    sys { id }
    treatment
    message
    highlight
    footnote
    ctaLabel
    ctaUrl
  }
`

// The editorial enum from the migration, mapped to the class suffix. Anything
// else an editor manages to save falls back to Simple — the migration's own
// default — rather than rendering an unstyled band.
const TREATMENTS = {
  Simple: 'simple',
  'Multi Text': 'multi-text'
}

// The 24px Support/phone glyph in the Simple button's left slot. Hand-authored
// rather than instance-swapped, and marked aria-hidden: the label beside it is
// the phone number, so announcing the icon would repeat it.
const PHONE_ICON = '<svg class="sd-promotion-cta-banner__icon" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h1.3c.7 0 1.3.46 1.45 1.14l.7 3.03a1.5 1.5 0 0 1-.72 1.66l-1.1.6a12.3 12.3 0 0 0 4.44 4.44l.6-1.1a1.5 1.5 0 0 1 1.66-.72l3.03.7A1.5 1.5 0 0 1 21 14.2v1.3a2.5 2.5 0 0 1-2.5 2.5h-.3C10.32 18 4 11.68 4 5.8Z"/></svg>'

// The icon is derived from the destination, not chosen by an editor: a Simple
// banner whose button dials a number gets the handset, and one pointing at
// /sleep-quiz does not. If the designer wants it on every Simple button
// regardless of destination, this becomes unconditional — it still does not
// become a field.
function isTelLink (url) {
  return /^tel:/i.test(String(url === null || url === undefined ? '' : url).trim())
}

export function render (data) {
  const id = data.sys?.id
  const treatment = variant(TREATMENTS, data.treatment, 'Simple')

  // Both halves or neither. Contentful requires them together, so this only
  // catches entries created before that validation or edited through the API —
  // and a button with no destination, or a link with no accessible name, is
  // worse than no button.
  const hasCta = Boolean(data.ctaLabel && data.ctaUrl)
  const withIcon = treatment === 'simple' && isTelLink(data.ctaUrl)

  // safeUrl() escapes on its way out, so its result goes straight into the
  // attribute rather than through attrs(), which would escape it a second time
  // and turn an `&` in a query string into `&amp;amp;`.
  const cta = hasCta
    ? `<a class="${classNames(
      'sd-button',
      'sd-button--medium',
      treatment === 'simple' ? 'sd-button--orange' : 'sd-button--white',
      // Narrow is the desktop width. At mobile the section stretches the button
      // to 100%, which makes its intrinsic padding-inline moot, so there is no
      // second class to swap at the breakpoint.
      'sd-button--narrow',
      withIcon && 'sd-button--icon-left',
      'sd-promotion-cta-banner__cta'
    )}" href="${safeUrl(data.ctaUrl)}"${inspect(id, 'ctaLabel')}>${withIcon ? PHONE_ICON : ''}${escapeHtml(data.ctaLabel)}</a>`
    : ''

  // -- Simple: the whole banner is one run of copy plus the button.
  if (treatment === 'simple') {
    const message = data.message
      ? `<p class="sd-promotion-cta-banner__message"${inspect(id, 'message')}>${escapeHtml(data.message)}</p>`
      : ''

    // The wrapper drops empty sections, so a section with nothing in it renders
    // nothing rather than a band of padding around a gap.
    if (!message && !cta) return ''

    return panel('simple', `${message}${cta}`)
  }

  // -- Multi Text: title, offer line, footnote, button.
  //
  // `message` is the heading here, not the largest text on the banner. It is the
  // heading because it is the field Contentful requires: making the optional
  // offer line the <h2> would leave the section with no heading at all whenever
  // an editor omits it. The offer line and the footnote are content beneath it.
  const title = data.message
    ? `<h2 class="sd-promotion-cta-banner__title"${inspect(id, 'message')}>${escapeHtml(data.message)}</h2>`
    : ''

  const highlight = data.highlight
    ? `<p class="sd-promotion-cta-banner__highlight"${inspect(id, 'highlight')}>${escapeHtml(data.highlight)}</p>`
    : ''

  const footnote = data.footnote
    ? `<p class="sd-promotion-cta-banner__footnote"${inspect(id, 'footnote')}>${escapeHtml(data.footnote)}</p>`
    : ''

  const content = (title || highlight || footnote)
    ? `<div class="sd-promotion-cta-banner__content">${title}${highlight}${footnote}</div>`
    : ''

  if (!content && !cta) return ''

  return panel('multi-text', `${content}${cta}`)
}

// The root is the centring box — it carries the treatment's desktop max-width
// and nothing else. The fill, radius and padding sit on the inset panel, which
// is a different thing from the band behind it: the band's surface, spacing and
// vertical padding are the section wrapper's, and this renderer sets none of
// them.
function panel (treatment, children) {
  const classes = classNames(
    'sd-promotion-cta-banner',
    `sd-promotion-cta-banner--${treatment}`
  )

  return `<div class="${classes}"><div class="sd-promotion-cta-banner__panel">${children}</div></div>`
}
