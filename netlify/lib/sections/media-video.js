// =============================================================================
// Media / Video
// =============================================================================
//
// Figma: Media / Video (2316:5772) and Trust / Video (2295:8958). Six plain
// FRAMEs — three treatments at two viewports — and no COMPONENT_SET anywhere in
// either section, so there is no Device axis to mirror: the desktop/mobile pair
// inside each treatment is a CSS concern and lives in the stylesheet, at the one
// breakpoint the foundation publishes.
//
// Content type: mediaVideo (contentful-migrations/40_mediaVideo.js).
// Editor docs: docs/media-video-usage.md.
//
// One renderer, two Figma sections
// --------------------------------
// `presentation` carries the only axis that varies:
//
//   Centered      one 16:9 player under a centred header, with an optional
//                 lockup image over its top-right corner.
//   Gallery       two to four 16:9 players in a grid, posters and sources
//                 supplied as JSON rather than as linked entries.
//   Testimonial   one 9:16 player, beside the header at desktop and under it on
//                 mobile. Figma calls this frame "UGC"; the enum is editorial
//                 language, which is why it is not called that here.
//
// Everything else — bands, radii, shadows, gaps, the two viewports that
// disagree about the Testimonial band — is design, and design lives in
// src/scss/sections/_media-video.scss.
//
// Two ways to play a video, and why they render differently
// ---------------------------------------------------------
// `videoAsset` is a file in this space, so it renders as a real <video controls
// poster> with a <track> for its captions. That element plays with no
// JavaScript at all, loads nothing until the visitor asks for it (preload=none)
// and needs no third-party anything, so there is no facade around it and no
// custom play button over it: the browser's own chrome is the player's UI.
//
// `embedUrl` — and every gallery item, which is embed-only by model — is a
// third-party player. Those render as a facade: the poster, a play affordance,
// and a real <a> to the player URL. With no JavaScript that link is a working
// way to watch the video; with JavaScript, src/behaviours/media-video.js swaps
// an iframe in on click. That ordering is deliberate. Eagerly embedding four
// YouTube iframes for one Gallery section costs megabytes and sets third-party
// cookies on every visitor who never presses play, and an iframe player is
// useless without scripting anyway, so the no-JS path is a link rather than a
// dead rectangle.
//
// Player chrome is not modelled and not drawn here. Figma draws a play button,
// a time display, sound / fullscreen / more-options icons, a progress bar, a
// gallery scrim, testimonial pills and a four-thumbnail rail — all in one fixed
// state, with no hover, focus, playing, paused or error variant anywhere. It is
// the player's own UI, and re-implementing it as decoration would put fake
// controls next to real ones. The Testimonial thumbnail rail is not rendered
// either: it implies four videos, and the content model gives Testimonial one.
//
// What makes an entry incomplete
// ------------------------------
// Three rules, all from the migration, all resolved to "render nothing" because
// the section wrapper drops an empty section rather than banding padding around
// a gap:
//
//   * No usable video source.
//   * Centered or Testimonial with no poster — Contentful cannot make a field
//     required for two of three enum values, so the check is here.
//   * Centered or Testimonial with neither a captions file on a hosted video
//     nor a transcript. A video nobody can hear is not content, and Contentful
//     has no conditional requirement to express it with. Gallery items are not
//     held to this: the model marks their per-item transcript optional, so
//     enforcing it here would silently empty a correctly-authored gallery.
//
// =============================================================================

import { attrs, classNames, escapeHtml, inspect, safeUrl, variant } from '../html.js'

export const contentType = 'MediaVideo'

// Everything the three treatments need, in the one page query. `galleryVideos`
// is a JSON Object field, so it arrives parsed and is validated below rather
// than trusted.
export const fragment = `
  fragment mediaVideoFields on MediaVideo {
    sys { id }
    presentation
    eyebrow
    heading
    headingEmphasis
    subhead
    posterImage { url description width height }
    videoAsset { url contentType }
    embedUrl
    videoTitle
    captionsFile { url }
    transcript
    galleryVideos
    badgeImage { url description width height }
  }
`

// Editorial language from the migration, mapped to a class modifier. An unknown
// value falls back to the field's own default rather than emitting a modifier
// with no styles behind it.
const PRESENTATIONS = {
  Centered: 'centered',
  Gallery: 'gallery',
  Testimonial: 'testimonial'
}

// Two per row on desktop, so four fills the grid. Matches the migration's
// documented 2-4 range.
const GALLERY_LIMIT = 4

// The 30x34 triangle Figma draws inside the centred play badge, as one path so
// it inherits the badge's colour. Decorative — the link it sits in carries the
// accessible name.
const PLAY_ICON = '<svg class="sd-media-video__play-icon" width="30" height="34" viewBox="0 0 30 34" fill="currentColor" aria-hidden="true" focusable="false"><path d="M28.5 15.27a2 2 0 0 1 0 3.46L3.5 33.4A2 2 0 0 1 .5 31.67V2.33A2 2 0 0 1 3.5.6Z"/></svg>'

// safeUrl() escapes on its way out, so its result goes straight into the
// attribute rather than through attrs(), which would escape it a second time —
// and a player URL is exactly the kind that carries an ampersand-separated
// query string for that to break.
function urlAttribute (name, value) {
  return ` ${name}="${safeUrl(value)}"`
}

// Contentful asset. `alt` is the asset's own Description; passing $alt
// explicitly renders it decorative, which is right when a wrapping link already
// names the thing.
function renderAssetImage (asset, className, alt = null) {
  if (!asset?.url) return ''

  // Written out rather than passed through attrs(), which drops empty values by
  // design — and a decorative image needs alt="" present, not absent.
  const text = alt === null ? (asset.description || '') : alt

  return `<img class="${className}" alt="${escapeHtml(text)}"${attrs({
    src: asset.url,
    width: asset.width,
    height: asset.height,
    loading: 'lazy',
    decoding: 'async'
  })}>`
}

// Gallery posters are plain URLs, not assets, so there are no intrinsic
// dimensions to write out — see the trade-off recorded in the migration. The
// stylesheet holds the 16:9 box instead, so the tile still reserves its space
// and nothing shifts when the image lands.
function renderPosterUrl (url, className) {
  return `<img class="${className}" alt=""${urlAttribute('src', url)}${attrs({
    loading: 'lazy',
    decoding: 'async'
  })}>`
}

function renderHeader (data, id) {
  // Hidden in all six Figma frames but the gap for it is drawn, so it is an
  // optional slot: filled it renders, empty the header closes up.
  const eyebrow = data.eyebrow
    ? `<p class="sd-media-video__eyebrow"${inspect(id, 'eyebrow')}>${escapeHtml(data.eyebrow)}</p>`
    : ''

  // One sentence in two faces: a sans-serif opening run, then a serif run
  // filled with the brand gradient. One <h2> holding two spans keeps it a
  // single heading for assistive technology, which is what it reads as. The
  // space between them survives in the accessible name and in copied text even
  // where the layout collapses it.
  const lead = data.heading
    ? `<span class="sd-media-video__lead"${inspect(id, 'heading')}>${escapeHtml(data.heading)}</span>`
    : ''

  const emphasis = data.headingEmphasis
    ? `<span class="sd-media-video__emphasis"${inspect(id, 'headingEmphasis')}>${escapeHtml(data.headingEmphasis)}</span>`
    : ''

  const heading = (lead || emphasis)
    ? `<h2 class="sd-media-video__heading">${[lead, emphasis].filter(Boolean).join(' ')}</h2>`
    : ''

  // Plain text, not rich text. Gallery draws none at either viewport.
  const subhead = data.subhead
    ? `<p class="sd-media-video__subhead"${inspect(id, 'subhead')}>${escapeHtml(data.subhead)}</p>`
    : ''

  if (!eyebrow && !heading && !subhead) return ''

  return `<div class="sd-media-video__header">${eyebrow}${heading}${subhead}</div>`
}

// A native disclosure, so the transcript is readable, findable by the browser's
// own find-in-page once opened, and needs no script. Line breaks are preserved
// by the stylesheet rather than by turning the field into markup — the model
// asks editors to start each speaker on a new line, and that is all it is.
function renderTranscript (text, entryId, fieldId) {
  if (!text) return ''

  return `<details class="sd-media-video__transcript"${inspect(entryId, fieldId)}>` +
    '<summary class="sd-media-video__transcript-summary">Read the transcript</summary>' +
    `<p class="sd-media-video__transcript-body">${escapeHtml(text)}</p></details>`
}

// A hosted file: real controls, real captions, no facade. preload="none" means
// the poster is the only thing fetched until the visitor presses play.
function renderHostedVideo (data, label) {
  // srclang and label are hardcoded to English, and that is a decision rather
  // than an oversight: all of this site's content is produced in the US, so the
  // content model deliberately carries no captions-language field. A review
  // flagged that a Spanish VTT would announce as English — true, and the day a
  // non-English captions file exists this needs a language field on `mediaVideo`
  // (and a migration, since 40 will have been applied by then). Until that day,
  // a field with one possible value is a field an editor has to think about for
  // no reason. Do not "fix" this by guessing a default from the entry.
  const captions = data.captionsFile?.url
    ? `<track${attrs({
      kind: 'captions',
      src: data.captionsFile.url,
      srclang: 'en',
      label: 'English',
      default: true
    })}>`
    : ''

  // The last resort, for a browser that cannot play the file at all: the file
  // itself, as a link. Never shown by a browser that renders the element — and
  // still through safeUrl(), because a CDN-issued asset URL is a field an editor
  // can change and html.js allows no exceptions.
  const fallback = `<a${urlAttribute('href', data.videoAsset.url)}>Download the video</a>`

  return `<video class="sd-media-video__video"${attrs({
    controls: true,
    playsinline: true,
    preload: 'none',
    poster: data.posterImage?.url,
    'aria-label': label
  })}><source${attrs({ src: data.videoAsset.url, type: data.videoAsset.contentType })}>${captions}${fallback}</video>`
}

// The third-party facade. It is a link because without JavaScript that is what
// it has to be — a real destination that plays the video — and the behaviour
// takes the click only once it is bound.
function renderFacade (src, poster, label) {
  const url = safeUrl(src)

  // safeUrl returns '#' for an empty or script-bearing value. A facade pointing
  // at nothing is a dead control, so there is no facade.
  if (url === '#') return ''

  const play = `<span class="sd-media-video__play" aria-hidden="true">${PLAY_ICON}</span>`
  const name = `<span class="sr-only">Play video: ${escapeHtml(label)}</span>`

  return `<a class="sd-media-video__facade" href="${url}" data-behaviour="video-facade" data-video-src="${url}" data-video-title="${escapeHtml(label)}">${poster}${play}${name}</a>`
}

// Centered and Testimonial: one video, from one of the two source fields.
function renderSingle (data, id, presentation) {
  // Gallery carries its posters per tile; these two do not, and a player with
  // no still is a grey box until it loads.
  if (!data.posterImage?.url) return ''

  // Captions only work with a hosted file — a third-party player carries its
  // own inside the provider's UI — so an embed has to bring a transcript.
  const hosted = Boolean(data.videoAsset?.url)
  const accessible = (hosted && data.captionsFile?.url) || Boolean(data.transcript)
  if (!accessible) return ''

  // The player's accessible name. videoTitle is the field for it; the heading
  // is a worse name than a written one but a better one than none.
  const label = data.videoTitle || data.heading || 'Video'

  const player = hosted
    ? renderHostedVideo(data, label)
    : renderFacade(data.embedUrl, renderAssetImage(data.posterImage, 'sd-media-video__poster', ''), label)

  if (!player) return ''

  // Centered only, and only when an editor has uploaded one: the corner lockup,
  // shipped as one exported image because the mobile step is outlines-only in
  // Figma and the desktop step mixes live type with the same artwork.
  const badge = (presentation === 'centered' && data.badgeImage?.url)
    ? renderAssetImage(data.badgeImage, 'sd-media-video__badge')
    : ''

  const inspectField = hosted ? 'videoAsset' : 'embedUrl'

  const transcript = renderTranscript(data.transcript, id, 'transcript')

  return `<div class="sd-media-video__media"><div class="sd-media-video__player"${inspect(id, inspectField)}>${player}${badge}</div>${transcript}</div>`
}

// The JSON repeater, validated rather than trusted: it is a raw-text field with
// no picker and no schema behind it, so anything missing a source, a poster or
// a label is dropped instead of rendering a blank tile.
function galleryItems (value) {
  if (!Array.isArray(value)) return []

  return value
    .filter((item) => {
      if (!item || typeof item !== 'object') return false
      return ['videoUrl', 'posterUrl', 'label']
        .every((key) => typeof item[key] === 'string' && item[key].trim())
    })
    .slice(0, GALLERY_LIMIT)
}

function renderGalleryItem (item) {
  const facade = renderFacade(
    item.videoUrl,
    renderPosterUrl(item.posterUrl, 'sd-media-video__poster'),
    item.label
  )

  if (!facade) return ''

  // Per-item transcript is optional in the model, so a tile without one is
  // valid rather than incomplete.
  const transcript = typeof item.transcript === 'string' ? item.transcript.trim() : ''

  return `<li class="sd-media-video__item"><div class="sd-media-video__player">${facade}</div>${renderTranscript(transcript, null, null)}</li>`
}

function renderGallery (data, id) {
  const tiles = galleryItems(data.galleryVideos)
    .map(renderGalleryItem)
    .filter(Boolean)
    .join('')

  if (!tiles) return ''

  // A list, because a set of videos is one. The two-up rows Figma draws are a
  // grid in CSS and need no markup of their own.
  return `<div class="sd-media-video__media"><ul class="sd-media-video__grid"${inspect(id, 'galleryVideos')}>${tiles}</ul></div>`
}

export function render (data) {
  const id = data.sys?.id
  const presentation = variant(PRESENTATIONS, data.presentation, 'Centered')

  const media = presentation === 'gallery'
    ? renderGallery(data, id)
    : renderSingle(data, id, presentation)

  // A video section with no playable video is a heading with nothing under it,
  // so the whole section goes rather than half of it.
  if (!media) return ''

  const header = renderHeader(data, id)

  return `<div class="${classNames('sd-media-video', `sd-media-video--${presentation}`)}">${header}${media}</div>`
}
