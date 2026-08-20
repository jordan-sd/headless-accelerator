// =============================================================================
// Media / Content+Media
// =============================================================================
//
// Figma: Media / Content+Media (node 2316:4904). One column of copy beside one
// image, with an optional button. Six plain FRAMEs — three named treatments,
// each drawn at 1440 and 393 — and no COMPONENT_SET, so there is no Device axis
// and no variant matrix to mirror here. Every desktop -> mobile difference the
// spec lists is an authored responsive decision and lives in
// src/scss/sections/_media-content-media.scss.
//
// Content type: mediaContentMedia (contentful-migrations/39_mediaContentMedia.js).
// Editor docs: docs/media-content-media-usage.md.
//
// Three independent axes, exactly as modelled:
//   mediaPosition   Media Left / Media Right — which side the image sits on at
//                   desktop. No effect at mobile, where the image always sits
//                   between the heading and the copy. The side and nothing else.
//   copyTreatment   Plain / Stylized Card — whether the copy sits on the band
//                   or in a tinted rounded panel.
//   blockStyle      Standard / Feature — how prominent the row is: the heading
//                   step, the image's aspect ratio and the column gap.
//                   contentful-migrations/48_mediaContentMediaBlockStyle.js
//                   explains why this is its own field rather than the position
//                   frames' bundled treatment, and why `Feature` cannot widen
//                   the band it sits in.
//
// The three produce eight combinations and this renderer branches on none of
// them beyond class modifiers and one extra element: the gradient rule that
// only the card treatment draws. Everything else is CSS.
//
// The Figma card's four feature rows are not entries and not a JSON field —
// they are list items inside `body`, and a leading bold run reads as the row's
// title. That is a rendering of Contentful's own rich text output
// (`<li><p><b>Title</b> description</p></li>`), so it needs no markup here; the
// stylesheet promotes `b:first-child` to a block. Keeping it in the rich text
// is what lets one required field carry the lead paragraph, the dot bullets and
// the card's feature rows without spending a content type slot.
//
// Nothing in the section is interactive beyond the CTA link, so it ships no
// JavaScript.
//
// =============================================================================

import { attrs, classNames, escapeHtml, inspect, safeUrl, variant } from '../html.js'

export const contentType = 'MediaContentMedia'

export const fragment = `
  fragment mediaContentMediaFields on MediaContentMedia {
    sys { id }
    eyebrow
    heading
    headingEmphasis
    body { json }
    image { url title description width height }
    mediaPosition
    copyTreatment
    blockStyle
    ctaLabel
    ctaUrl
  }
`

// Editorial language from the migration, mapped onto class modifiers. An unknown
// value falls back to the field's own default rather than emitting a modifier
// with no styles behind it.
const POSITIONS = {
  'Media Left': 'media-left',
  'Media Right': 'media-right'
}

const TREATMENTS = {
  Plain: 'plain',
  'Stylized Card': 'card'
}

// `Standard` is both the field default and what the section rendered before this
// field existed, so an entry saved without it — and a garbage value — has to land
// on `standard`, not on nothing.
const STYLES = {
  Standard: 'standard',
  Feature: 'feature'
}

export function render (data, ctx) {
  const id = data.sys?.id
  const position = variant(POSITIONS, data.mediaPosition, 'Media Right')
  const treatment = variant(TREATMENTS, data.copyTreatment, 'Plain')
  const style = variant(STYLES, data.blockStyle, 'Standard')

  // "Our Philosophy" — a label above the heading, not part of the heading
  // sentence, so it is a paragraph rather than a run inside the <h2>.
  const eyebrow = data.eyebrow
    ? `<p class="sd-media-content-media__eyebrow"${inspect(id, 'eyebrow')}>${escapeHtml(data.eyebrow)}</p>`
    : ''

  // The heading is one sentence set in two faces: a sans-serif opening run and a
  // serif closing run filled with the brand gradient. One <h2> holding two
  // inline spans keeps it a single heading for assistive technology, which is
  // what it reads as, and lets the sentence wrap as one sentence. The space
  // between the runs is a real space so the accessible name and any copied text
  // do not run them together.
  const lead = data.heading
    ? `<span class="sd-media-content-media__heading-lead"${inspect(id, 'heading')}>${escapeHtml(data.heading)}</span>`
    : ''

  const emphasis = data.headingEmphasis
    ? `<span class="sd-media-content-media__heading-emphasis"${inspect(id, 'headingEmphasis')}>${escapeHtml(data.headingEmphasis)}</span>`
    : ''

  const heading = (lead || emphasis)
    ? `<h2 class="sd-media-content-media__heading">${[lead, emphasis].filter(Boolean).join(' ')}</h2>`
    : ''

  // The gradient bar under the card title. Presentational, drawn by the
  // stylesheet, and announced by nothing — so it is an empty element that
  // assistive technology is told to skip rather than a character or an image.
  const rule = (treatment === 'card' && heading)
    ? '<span class="sd-media-content-media__rule" aria-hidden="true"></span>'
    : ''

  const head = (eyebrow || heading)
    ? `<div class="sd-media-content-media__head">${eyebrow}${heading}${rule}</div>`
    : ''

  // ctx.richText is injected rather than imported so this module stays free of
  // platform dependencies. It returns already-escaped HTML, which is why it is
  // the one value interpolated raw in this file. .sd-rich-text puts back the
  // block rhythm the reset zeroes.
  const body = data.body?.json
    ? `<div class="sd-media-content-media__body sd-rich-text"${inspect(id, 'body')}>${ctx.richText(data.body.json)}</div>`
    : ''

  // A label with no URL, or a URL with no label, renders nothing — a button
  // that goes nowhere is worse than no button. It navigates, so it is an <a>.
  const cta = (data.ctaLabel && data.ctaUrl)
    ? `<a class="sd-button sd-button--large sd-button--blue sd-media-content-media__cta"${attrs({
      href: safeUrl(data.ctaUrl)
    })}${inspect(id, 'ctaLabel')}>${escapeHtml(data.ctaLabel)}</a>`
    : ''

  // Alt text comes from the asset's own Description field. An asset without one
  // is decorative — the heading and body already carry the meaning — and
  // decorative means an empty alt, not a missing one, which is why it is written
  // out here rather than passed through attrs(), which drops empty values by
  // design. width/height are the intrinsic dimensions Contentful reports, so the
  // browser has an aspect ratio before the CSS lands; the crop is the
  // stylesheet's.
  const image = data.image?.url
    ? `<img class="sd-media-content-media__image" alt="${escapeHtml(data.image.description || '')}"${attrs({
      src: data.image.url,
      width: data.image.width,
      height: data.image.height,
      loading: 'lazy',
      decoding: 'async'
    })}${inspect(id, 'image')}>`
    : ''

  const copy = (head || body || cta)
    ? `<div class="sd-media-content-media__copy">${head}${body}${cta}</div>`
    : ''

  // The wrapper drops empty sections, so a section with nothing in it renders
  // nothing rather than a band of padding around a gap.
  if (!copy && !image) return ''

  const classes = classNames(
    'sd-media-content-media',
    `sd-media-content-media--${position}`,
    `sd-media-content-media--${treatment}`,
    `sd-media-content-media--${style}`
  )

  // Copy before image in the DOM in every combination: it is the content, and
  // reading order should not change because an editor moved the picture. The
  // stylesheet reverses the row for Media Left and reorders the stack at mobile.
  return `<div class="${classes}">${copy}${image}</div>`
}
