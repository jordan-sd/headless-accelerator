// =============================================================================
// Media / Multicolumn
// =============================================================================
//
// Figma: Media / Multicolumn (node 2215:4089). A centred two-run heading over a
// row of repeated items — a numbered step, a photo-and-text column, a card, a
// framed tile, or a swipeable card rail.
//
// Content type: mediaMulticolumn (contentful-migrations/38_mediaMulticolumn.js).
// Items: mediaItem (contentful-migrations/31_mediaItem.js), linked and fetched
// in this fragment — never in a second request from the browser.
// Editor docs: docs/media-multicolumn-usage.md.
//
// Fourteen plain FRAMEs, not a component set
// ------------------------------------------
// The section holds zero COMPONENT / COMPONENT_SET nodes, so none of the eight
// "variants" is a Figma variant axis and there is no Device axis to mirror. The
// eight drawings are reached from four fields — presentation, stepNumbers,
// itemMedia, columns — and the desktop/mobile pair inside each one is a
// breakpoint the stylesheet owns at 1080px, never a second branch here.
//
// One DOM, four presentations
// ---------------------------
// Every presentation emits the same item: an optional number badge, an optional
// image, a title, an optional description and an optional button. What changes
// between Columns, Cards, Framed Cards and Carousel is card chrome, gaps, crops
// and type step — all CSS. The one structural difference is the rail: Cards at
// three across and Carousel wrap the list in a scroll region and append dots
// (and, for Carousel, prev/next arrows). That is a content choice, not a
// viewport, so the branch costs nothing.
//
// What is deliberately not rendered
// ---------------------------------
//   * The item description under a card. Figma draws it on Media Cards and Full
//     Image Cards as a hidden layer, and the usage doc says Cards and Framed
//     Cards hide it. Carousel is the one card treatment that shows it, and
//     Content Cards (Cards with media off) shows it because that is the drawn
//     copy line above the button. Omitted rather than rendered-and-hidden, so
//     nothing ships markup a reader can never reach.
//   * The step badge outside the Columns presentation. `stepNumbers` is only
//     drawn there; the card treatments ignore it, as the field help says.
//   * The "Learn More" links, the "EXPLORE ALL TOPICS" block, the product and
//     team-member card alternates and the wave vector — all switched off in the
//     Figma file.
//
// JavaScript
// ----------
// Only the rail ships behaviour, and only as an enhancement: the track is a
// native horizontal scroller, usable by touch, trackpad, scrollbar and keyboard
// with no script at all. The dots and arrows cannot work without JavaScript, so
// they are rendered `hidden` and src/behaviours/media-multicolumn.js unhides and
// wires them. A dead control is worse than an absent one.
//
// =============================================================================

import { attrs, classNames, escapeHtml, inspect, safeUrl, variant } from '../html.js'

export const contentType = 'MediaMulticolumn'

// The items come down nested in the page query — the linked mediaItem entries
// and their assets are part of the page request, never a second round trip from
// the browser. limit: 8 matches the array size validation on the content type,
// so an entry that passes validation is never truncated here.
export const fragment = `
  fragment mediaMulticolumnFields on MediaMulticolumn {
    sys { id }
    presentation
    stepNumbers
    itemMedia
    columns
    eyebrow
    heading
    headingEmphasis
    subhead
    itemsCollection(limit: 8) {
      items {
        sys { id }
        title
        body
        image { url title description width height }
        linkLabel
        linkUrl
      }
    }
  }
`

// The editorial enum from the migration, mapped to a class modifier. Anything
// else an editor manages to save falls back to the field's own default rather
// than emitting a modifier with no styles behind it.
const PRESENTATIONS = {
  Columns: 'columns',
  Cards: 'cards',
  'Framed Cards': 'framed-cards',
  Carousel: 'carousel'
}

// Figma draws 2, 3 and 4 across; the field validation allows only those. An
// out-of-range value falls back to the field default rather than emitting a
// modifier with no grid behind it.
const COLUMN_COUNTS = [2, 3, 4]
const DEFAULT_COLUMNS = 3

// The Figma chevrons at their drawn size. Decorative: each button's accessible
// name is the visually hidden label beside the glyph, so the icon has nothing
// left to say.
const CHEVRON_LEFT = '<svg class="sd-media-multicolumn__chevron" width="32" height="32" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M8.3 12a1.05 1.05 0 0 1 .31-.74l6-6a1.05 1.05 0 0 1 1.48 1.48L10.84 12l5.26 5.26a1.05 1.05 0 0 1-1.48 1.48l-6-6a1.05 1.05 0 0 1-.31-.74Z"/></svg>'

const CHEVRON_RIGHT = '<svg class="sd-media-multicolumn__chevron" width="32" height="32" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M15.7 12a1.05 1.05 0 0 1-.31.74l-6 6a1.05 1.05 0 0 1-1.48-1.48L13.16 12 7.9 6.74a1.05 1.05 0 0 1 1.48-1.48l6 6c.2.2.31.46.31.74Z"/></svg>'

// ids have to be unique on the page and valid in an id attribute. Contentful
// sys ids are alphanumeric, but this is defensive: an id is a place escaping
// cannot help, because a broken id silently breaks aria-controls rather than
// throwing.
function idBase (entryId) {
  return `sd_media_multicolumn_${String(entryId || 'x').replace(/[^A-Za-z0-9_-]/g, '')}`
}

// Figma draws the item images at fixed sizes per presentation — 280x187 and
// 340x227 in the columns, 313x222 and 245x245 in the cards, 213x126 and 88x52
// in the framed tiles. The width/height attributes here are the intrinsic asset
// dimensions, so the browser has an aspect ratio before the CSS lands and the
// row does not jump; the crop itself is the stylesheet's job.
function renderImage (asset, className) {
  if (!asset?.url) return ''

  // Alt text lives in the asset's own Description field, falling back to the
  // asset title — the fragment already queries it, so that step costs nothing.
  //
  // The empty alt is the last resort rather than the first: an image sitting
  // directly above its own title and description is decorative under WCAG's
  // adjacent-text rule, and decorative means an empty alt, not a missing one.
  // Written out here rather than passed through attrs(), which drops empty
  // values by design.
  const alt = ` alt="${escapeHtml(asset.description || asset.title || '')}"`

  return `<img class="${className}"${alt}${attrs({
    src: asset.url,
    width: asset.width,
    height: asset.height,
    loading: 'lazy',
    decoding: 'async'
  })}>`
}

function renderItem (item, index, options) {
  if (!item) return ''

  const id = item.sys?.id

  // The numeral is real content in a numbered sequence — "step 2" is what the
  // badge says — so it is not hidden from assistive technology. The list is an
  // <ol> when this is on, which carries the same order for anyone the badge is
  // not visible to.
  const badge = options.numbered
    ? `<span class="sd-media-multicolumn__badge">${escapeHtml(String(index + 1))}</span>`
    : ''

  // Framed Cards needs the wrapper for its gradient-backed slot, and the
  // Number + Media mobile layout needs it to pull the badge over the image, so
  // every presentation gets the same wrapper rather than two shapes of markup.
  const image = options.showMedia ? renderImage(item.image, 'sd-media-multicolumn__image') : ''
  const media = image ? `<div class="sd-media-multicolumn__media">${image}</div>` : ''

  const title = item.title
    ? `<h${options.headingLevel} class="sd-media-multicolumn__title"${inspect(id, 'title')}>${escapeHtml(item.title)}</h${options.headingLevel}>`
    : ''

  const text = (options.showBody && item.body)
    ? `<p class="sd-media-multicolumn__text"${inspect(id, 'body')}>${escapeHtml(item.body)}</p>`
    : ''

  // A label with no destination is not a link, and a destination with no label
  // has no accessible name — mediaItem's own field help says as much, so both
  // are required together rather than one being invented.
  //
  // Blue and orange alternate by position, which is exactly what Figma draws on
  // the two Content Cards ("Schedule Now" then "Email Us"). The same treatment
  // carries to any other presentation where an editor fills the link fields in;
  // Figma draws a button only on Content Cards, so that part is this file's
  // choice rather than a measured value.
  const link = (item.linkUrl && item.linkLabel)
    ? `<a class="${classNames(
      'sd-media-multicolumn__link',
      'sd-button',
      'sd-button--small',
      index % 2 === 0 ? 'sd-button--blue' : 'sd-button--orange'
    )}"${attrs({ href: safeUrl(item.linkUrl) })}${inspect(id, 'linkLabel')}>${escapeHtml(item.linkLabel)}</a>`
    : ''

  if (!badge && !media && !title && !text && !link) return ''

  const body = (title || text || link)
    ? `<div class="sd-media-multicolumn__body">${title}${text}${link}</div>`
    : ''

  return `<li class="sd-media-multicolumn__item"${attrs({ id: `${options.base}_i${index}` })}>${badge}${media}${body}</li>`
}

// Prev / next and the pagination dots. Both are `hidden` in the server-rendered
// markup: they do nothing without JavaScript, and the track behind them is a
// native scroller that works without either. src/behaviours/media-multicolumn.js
// removes the attribute once it has bound them.
function renderControls (items, base, trackId, withArrows) {
  const arrows = withArrows
    ? '<div class="sd-media-multicolumn__arrows" hidden data-carousel-arrows>' +
      `<button class="sd-media-multicolumn__arrow" type="button" data-carousel-step="-1"${attrs({ 'aria-controls': trackId })}>${CHEVRON_LEFT}<span class="sr-only">Previous items</span></button>` +
      `<button class="sd-media-multicolumn__arrow" type="button" data-carousel-step="1"${attrs({ 'aria-controls': trackId })}>${CHEVRON_RIGHT}<span class="sr-only">Next items</span></button>` +
      '</div>'
    : ''

  // One dot per item, counted from the list rather than typed by an editor — a
  // dot-count field would go stale the moment an item was added. Each dot is
  // named after the item it scrolls to, so the control reads as something other
  // than "button, button, button".
  const dots = items
    .map((item, index) => {
      const label = item?.title ? `Show ${item.title}` : `Show item ${index + 1}`

      return `<li class="sd-media-multicolumn__dot-item"><button class="sd-media-multicolumn__dot" type="button"${attrs({
        'data-carousel-goto': `${base}_i${index}`,
        'aria-current': index === 0 ? 'true' : false
      })}><span class="sr-only">${escapeHtml(label)}</span></button></li>`
    })
    .join('')

  return `<div class="sd-media-multicolumn__controls">${arrows}<ol class="sd-media-multicolumn__dots" hidden data-carousel-dots>${dots}</ol></div>`
}

export function render (data) {
  const id = data.sys?.id
  const base = idBase(id)

  const presentation = variant(PRESENTATIONS, data.presentation, 'Columns')
  const columns = COLUMN_COUNTS.includes(data.columns) ? data.columns : DEFAULT_COLUMNS

  // An item with no title, no copy, no image and no link is an empty column.
  const items = (data.itemsCollection?.items || [])
    .filter((item) => item && (item.title || item.body || item.image?.url || (item.linkLabel && item.linkUrl)))

  // The wrapper drops empty sections, so a multicolumn with nothing in it
  // renders nothing rather than a band of padding around a lone heading.
  if (!items.length) return ''

  const showMedia = data.itemMedia !== false

  // Only the Columns presentation draws the badges — the card treatments ignore
  // the switch, which is what the field help promises an editor.
  const numbered = presentation === 'columns' && data.stepNumbers === true

  // Cards and Framed Cards hide the item description; Columns and Carousel show
  // it. Cards with media off is the Content Cards treatment, where the copy line
  // above the button is drawn.
  const showBody = presentation === 'columns' ||
    presentation === 'carousel' ||
    (presentation === 'cards' && !showMedia)

  // Carousel is a rail at both viewports. Cards at three across is the Media
  // Cards drawing: a grid on desktop that becomes a swipeable rail with a
  // peeking card on mobile. Four-across cards are a plain grid.
  const rail = presentation === 'carousel' || (presentation === 'cards' && columns === 3)

  // Drawn on the Framed Cards frame as "Discover"; the Number / Media frames
  // draw a "How it works" eyebrow but switch it off, so this renders only when
  // an editor fills the slot in.
  const eyebrow = data.eyebrow
    ? `<p class="sd-media-multicolumn__eyebrow"${inspect(id, 'eyebrow')}>${escapeHtml(data.eyebrow)}</p>`
    : ''

  // The Figma heading is one sentence set in two faces: a sans-serif opening
  // run, then a serif run filled with the brand gradient. One <h2> holding two
  // spans keeps it a single heading for assistive technology, which is what it
  // reads as. The space between the spans survives in the accessible name and in
  // copied text even where the layout collapses it.
  const lead = data.heading
    ? `<span class="sd-media-multicolumn__lead"${inspect(id, 'heading')}>${escapeHtml(data.heading)}</span>`
    : ''

  const emphasis = data.headingEmphasis
    ? `<span class="sd-media-multicolumn__emphasis"${inspect(id, 'headingEmphasis')}>${escapeHtml(data.headingEmphasis)}</span>`
    : ''

  const heading = (lead || emphasis)
    ? `<h2 class="sd-media-multicolumn__heading">${[lead, emphasis].filter(Boolean).join(' ')}</h2>`
    : ''

  const subhead = data.subhead
    ? `<p class="sd-media-multicolumn__subhead"${inspect(id, 'subhead')}>${escapeHtml(data.subhead)}</p>`
    : ''

  const header = (eyebrow || heading || subhead)
    ? `<div class="sd-media-multicolumn__header">${eyebrow}${heading}${subhead}</div>`
    : ''

  // With a section heading the item titles descend to h3. `heading` is required
  // on the content type, but an entry saved before the field existed can still
  // arrive without it, in which case the titles are the top level here and take
  // h2 rather than skipping a level.
  const headingLevel = heading ? 3 : 2

  const options = { base, headingLevel, numbered, showBody, showMedia }
  const rows = items.map((item, index) => renderItem(item, index, options)).join('')

  // An ordered list when the badges are on, because the order is then the
  // meaning; an unordered one otherwise.
  const listTag = numbered ? 'ol' : 'ul'
  const list = `<${listTag} class="sd-media-multicolumn__items"${inspect(id, 'items')}>${rows}</${listTag}>`

  const rootClass = classNames(
    'sd-media-multicolumn',
    `sd-media-multicolumn--${presentation}`,
    `sd-media-multicolumn--cols-${columns}`,
    numbered && 'sd-media-multicolumn--numbered',
    showMedia ? 'sd-media-multicolumn--has-media' : 'sd-media-multicolumn--no-media',
    rail && 'sd-media-multicolumn--rail'
  )

  if (!rail) {
    return `<div class="${rootClass}">${header}${list}</div>`
  }

  // The scroll region needs an accessible name to be announced, and tabindex so
  // it can be reached and scrolled with a keyboard — a scrollable box that is
  // not focusable is unreachable without a pointer.
  const trackName = [data.heading, data.headingEmphasis].filter(Boolean).join(' ') || 'Items'
  const trackId = `${base}_track`

  const track = `<div class="sd-media-multicolumn__track" role="group" tabindex="0"${attrs({
    id: trackId,
    'aria-label': trackName
  })}>${list}</div>`

  const controls = renderControls(items, base, trackId, presentation === 'carousel')

  const carousel = '<div class="sd-media-multicolumn__carousel" data-behaviour="media-multicolumn-carousel">' +
    `${track}${controls}</div>`

  return `<div class="${rootClass}">${header}${carousel}</div>`
}
