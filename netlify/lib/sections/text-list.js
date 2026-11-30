// =============================================================================
// Text / List
// =============================================================================
//
// Figma: Text / List (node 2736:3088). A stacked list of rows. Each row is a
// fixed marker box on the left — a numbered pill or an icon — beside a two-part
// text column: a bold row heading over a line of copy.
//
// Content type: textList (contentful-migrations/41_textList.js).
// Items: mediaItem (contentful-migrations/31_mediaItem.js), linked and fetched
// in this fragment — never in a second request from the browser.
// Editor docs: docs/text-list-usage.md.
//
// Four plain FRAMEs, one axis
// ---------------------------
// The section holds List-Numbers and List-Icons, each drawn at 1440 and at 393,
// and not one of them is a COMPONENT_SET — so there is no Device axis to mirror
// and the two names are not a published variant axis either. The tree is
// identical at both widths (the marker never stacks above the text) and only
// scalars change, so the desktop/mobile pair is the stylesheet's, and the only
// branch here is the marker.
//
// No heading
// ----------
// Neither frame draws one. `title` is an admin label for the Contentful entry
// list and the reference picker, and is deliberately not rendered — a visible
// heading is a textHeaderSubhead entry above this one in the same Section, which
// is how the Figma library composes headings onto headless sections. That is
// also why the row headings are <h3>: they sit under that <h2>.
//
// Nothing in the section is interactive. No hover, focus or active state is
// drawn, no row is a link or a button, and mediaItem's linkLabel / linkUrl are
// unused here — so they are not in the fragment and this section ships no
// JavaScript.
//
// =============================================================================

import { attrs, classNames, escapeHtml, inspect, variant } from '../html.js'

export const contentType = 'TextList'

// The rows come down nested in the page query — the linked mediaItem entries
// and their assets are part of the page request. limit: 10 matches the array
// size validation on the content type, so an entry that passes validation is
// never truncated here.
export const fragment = `
  fragment textListFields on TextList {
    sys { id }
    marker
    itemsCollection(limit: 10) {
      items {
        sys { id }
        title
        body
        image { url title description width height }
      }
    }
  }
`

// The editorial enum from the migration, mapped to a class modifier. Anything
// else an editor manages to save falls back to the field's own default rather
// than emitting a modifier with no styles behind it.
const MARKERS = {
  Numbers: 'numbers',
  Icons: 'icons'
}

// Figma draws the icons at 48x48 mobile and 64x64 desktop, with the artwork
// inset inside its own viewBox. The width/height attributes are the intrinsic
// asset dimensions, so the browser has an aspect ratio before the CSS lands;
// the box size is the stylesheet's.
function renderIcon (asset) {
  if (!asset?.url) return ''

  // The icon sits immediately beside its own row heading and copy, so under
  // WCAG's adjacent-text rule it is decorative unless the asset carries a
  // description of its own — and decorative means an empty alt, not a missing
  // one. Written out here rather than passed through attrs(), which drops empty
  // values by design.
  const alt = ` alt="${escapeHtml(asset.description || '')}"`

  return `<img class="sd-text-list__icon-image"${alt}${attrs({
    src: asset.url,
    width: asset.width,
    height: asset.height,
    loading: 'lazy',
    decoding: 'async'
  })}>`
}

function renderItem (item, index, marker) {
  if (!item) return ''

  const id = item.sys?.id

  const title = item.title
    ? `<h3 class="sd-text-list__title"${inspect(id, 'title')}>${escapeHtml(item.title)}</h3>`
    : ''

  const body = item.body
    ? `<p class="sd-text-list__body"${inspect(id, 'body')}>${escapeHtml(item.body)}</p>`
    : ''

  // A row with a marker and no words is an empty pill, so it is dropped rather
  // than drawn.
  if (!title && !body) return ''

  // The numeral is positional — mediaItem has no number field precisely so that
  // a reorder cannot leave it stale. It is real content in a numbered sequence
  // ("step 2" is what the pill says), so it is rendered as visible text and not
  // hidden from assistive technology; it also cannot be a ::marker, because it
  // carries its own fill on its own pill.
  //
  // In the Icons variant the box is emitted whether or not the row has an
  // image, so every row's text column keeps the same left edge. Figma never
  // draws a row without artwork, so an image-less Icons row is undesigned; an
  // empty box is the least surprising reading of it.
  const box = marker === 'icons'
    ? `<span class="sd-text-list__icon">${renderIcon(item.image)}</span>`
    : `<span class="sd-text-list__number">${escapeHtml(String(index + 1))}</span>`

  return `<li class="sd-text-list__item">${box}<div class="sd-text-list__text">${title}${body}</div></li>`
}

export function render (data) {
  const id = data.sys?.id
  const marker = variant(MARKERS, data.marker, 'Numbers')

  const items = (data.itemsCollection?.items || [])
    .map((item, index) => renderItem(item, index, marker))
    .filter(Boolean)
    .join('')

  // The wrapper drops empty sections, so a section with no rows must render
  // nothing rather than a band of padding around a gap.
  if (!items) return ''

  // <ol> for Numbers: the visible numerals are the order, so the order belongs
  // in the markup too. <ul> for Icons, where the sequence carries no meaning.
  const tag = marker === 'numbers' ? 'ol' : 'ul'

  return `<div class="${classNames('sd-text-list', `sd-text-list--${marker}`)}">` +
    `<${tag} class="sd-text-list__items"${inspect(id, 'items')}>${items}</${tag}>` +
    '</div>'
}
