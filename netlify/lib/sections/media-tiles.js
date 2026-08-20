// =============================================================================
// Media / Tiles
// =============================================================================
//
// Figma: Media / Tiles (node 3312:1912). A centred two-run heading over a photo
// beside a grid of stat tiles — icon, number, label — two per row on desktop
// and stacked under the photo on mobile.
//
// Content type: mediaTiles (contentful-migrations/34_mediaTiles.js).
// Editor docs: docs/media-tiles-usage.md.
//
// Four plain Figma frames, no COMPONENT_SET, so there is no Device axis and no
// variant switching to mirror. The only axis is which side the photo sits on at
// desktop; at mobile it is the first child either way, which is a CSS concern
// and not a second branch here. Nothing in the section is interactive — no
// links, no buttons, no behaviour — so it ships no JavaScript.
//
// The tiles are `mediaItem` entries (31_mediaItem.js), the shared repeater item:
// title = the number ("96%"), body = the label ("patient satisfaction"),
// image = the icon. linkLabel / linkUrl are unused by this section, so they are
// not in the fragment.
//
// =============================================================================

import { attrs, classNames, escapeHtml, inspect, variant } from '../html.js'

export const contentType = 'MediaTiles'

// The tiles come down nested in this one query — the linked mediaItem entries
// and their assets are part of the page request, never a second round trip from
// the browser. limit: 4 matches the migration's size validation.
export const fragment = `
  fragment mediaTilesFields on MediaTiles {
    sys { id }
    heading
    headingEmphasis
    subhead
    image { url title description width height }
    imagePosition
    tilesCollection(limit: 4) {
      items {
        sys { id }
        title
        body
        image { url title description width height }
      }
    }
  }
`

// Editorial language from the migration, mapped to a class modifier. An unknown
// value falls back to the field's own default rather than emitting a modifier
// with no styles behind it.
const IMAGE_POSITIONS = {
  'Image Left': 'image-left',
  'Image Right': 'image-right'
}

// Figma draws the photo at 480x480 desktop / 200x200 mobile and the icons at
// 48x48. The rendered width/height attributes are the intrinsic asset
// dimensions where Contentful reports them, so the browser has an aspect ratio
// before the CSS lands; the square crop is done by the stylesheet.
function renderImage (asset, className, extra = {}) {
  if (!asset?.url) return ''

  // Alt text lives in the asset's own Description field. An asset without one
  // is decorative — the tile's number and label already carry the meaning — and
  // decorative means an empty alt, not a missing one. It is written out here
  // rather than passed through attrs(), which drops empty values by design.
  const alt = ` alt="${escapeHtml(asset.description || '')}"`

  return `<img class="${className}"${alt}${attrs({
    src: asset.url,
    width: asset.width,
    height: asset.height,
    loading: 'lazy',
    decoding: 'async',
    ...extra
  })}>`
}

function renderTile (tile) {
  if (!tile) return ''

  const id = tile.sys?.id

  // Icon only — the number and label beside it are the accessible content, so
  // an icon that has no description is decorative and carries alt="".
  const icon = renderImage(tile.image, 'sd-media-tiles__icon')

  const number = tile.title
    ? `<span class="sd-media-tiles__number"${inspect(id, 'title')}>${escapeHtml(tile.title)}</span>`
    : ''

  const label = tile.body
    ? `<span class="sd-media-tiles__label"${inspect(id, 'body')}>${escapeHtml(tile.body)}</span>`
    : ''

  if (!icon && !number && !label) return ''

  const text = (number || label)
    ? `<span class="sd-media-tiles__stat-text">${number}${label}</span>`
    : ''

  return `<li class="sd-media-tiles__stat">${icon}${text}</li>`
}

export function render (data) {
  const id = data.sys?.id
  const position = variant(IMAGE_POSITIONS, data.imagePosition, 'Image Left')

  // The Figma heading is one sentence set in two faces: a sans-serif opening
  // run, then a serif run filled with the brand gradient. One <h2> holding two
  // spans keeps it a single heading for assistive technology, which is what it
  // reads as. The space between the spans is collapsed by the flex layout but
  // keeps the accessible name and copied text from running the runs together.
  const lead = data.heading
    ? `<span class="sd-media-tiles__lead"${inspect(id, 'heading')}>${escapeHtml(data.heading)}</span>`
    : ''

  const emphasis = data.headingEmphasis
    ? `<span class="sd-media-tiles__emphasis"${inspect(id, 'headingEmphasis')}>${escapeHtml(data.headingEmphasis)}</span>`
    : ''

  const heading = (lead || emphasis)
    ? `<h2 class="sd-media-tiles__heading">${[lead, emphasis].filter(Boolean).join(' ')}</h2>`
    : ''

  // Hidden in all four Figma frames but modelled as an optional slot, so it is
  // rendered only when an editor fills it in. Plain text, not rich text.
  const subhead = data.subhead
    ? `<p class="sd-media-tiles__subhead"${inspect(id, 'subhead')}>${escapeHtml(data.subhead)}</p>`
    : ''

  const header = (heading || subhead)
    ? `<div class="sd-media-tiles__header">${heading}${subhead}</div>`
    : ''

  const image = renderImage(data.image, 'sd-media-tiles__image')

  const tiles = (data.tilesCollection?.items || [])
    .map(renderTile)
    .filter(Boolean)
    .join('')

  // A list, because that is what a set of stats is. Figma draws two rows of two
  // rather than a list, but the grouping is the meaning, not the rows — and the
  // rows are a two-column grid in CSS, so they need no markup of their own.
  const stats = tiles
    ? `<ul class="sd-media-tiles__stats"${inspect(id, 'tiles')}>${tiles}</ul>`
    : ''

  const body = (image || stats)
    ? `<div class="sd-media-tiles__body">${image}${stats}</div>`
    : ''

  // The wrapper drops empty sections, so a section with nothing in it must
  // render nothing rather than a band of padding around a gap.
  if (!header && !body) return ''

  return `<div class="${classNames('sd-media-tiles', `sd-media-tiles--${position}`)}">${header}${body}</div>`
}
