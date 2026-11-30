// =============================================================================
// Media / Video — embed facade
// =============================================================================
//
// Enhancement for third-party embeds only. A video uploaded to Contentful
// renders as a real <video controls> and ships no JavaScript at all; this file
// never sees it.
//
// What is already true before this runs: netlify/lib/sections/media-video.js
// rendered the poster, a play badge and a real <a href> to the player URL. With
// no JavaScript — or before this file has loaded — that link is a working way
// to watch the video, which is more than an iframe offers a visitor with
// scripting off. Nothing here constructs the control; it takes the click off a
// link that already worked and plays the video in place instead of navigating
// away.
//
// The reason the iframe is not simply server-rendered: a Gallery section is up
// to four players, and four eagerly embedded YouTube frames cost megabytes and
// set third-party cookies for every visitor, including the ones who never press
// play. Deferring the embed to the click is the whole point of the facade.
//
// Registration: add to the BEHAVIOURS map in src/app.js as
// `'video-facade': initVideoFacade`, keyed off the data-behaviour attribute the
// renderer emits. That map is a shared file, so the integration step wires it
// rather than this one.
//
// =============================================================================

const ALLOWED_PROTOCOLS = ['https:', 'http:']

const SANDBOX = 'allow-scripts allow-same-origin allow-presentation allow-popups'

// Providers all read `autoplay=1`, and the visitor has just pressed play, so
// starting muted-and-waiting would be a second click for nothing. A URL that
// will not parse is used exactly as authored rather than guessed at.
function playerUrl (src) {
  try {
    const url = new URL(src, window.location.href)
    if (!ALLOWED_PROTOCOLS.includes(url.protocol)) return null
    url.searchParams.set('autoplay', '1')
    return url.toString()
  } catch (error) {
    return null
  }
}

export default function initVideoFacade (facade) {
  const src = facade.dataset.videoSrc
  if (!src) return

  facade.addEventListener('click', (event) => {
    // Modified and non-primary clicks belong to the browser: opening the player
    // in a new tab is a reasonable thing to want, and the link still points at
    // somewhere real.
    if (event.defaultPrevented) return
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return

    const url = playerUrl(src)
    if (!url) return

    event.preventDefault()

    const frame = document.createElement('iframe')
    frame.className = 'sd-media-video__frame'
    frame.title = facade.dataset.videoTitle || 'Video'
    frame.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture'
    frame.allowFullscreen = true

    // The point of a facade is limiting what a third party gets, and an
    // unsandboxed frame with a full Referer undoes most of that. sandbox
    // withholds top-level navigation, so the provider cannot redirect the page
    // out from under the visitor; the four tokens are what a hosted player
    // actually needs — scripts to run at all, same-origin to reach its own
    // storage and API, presentation to cast, popups for the provider's own
    // "watch on" links. referrerpolicy sends the origin rather than the whole
    // URL, which is enough for a provider's domain allowlist to pass.
    frame.setAttribute('sandbox', SANDBOX)
    frame.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin')

    frame.src = url

    facade.replaceWith(frame)

    // The element that had focus has just been removed, which would otherwise
    // drop focus back to the top of the document. An iframe is focusable, so
    // keyboard focus follows the video into the player.
    frame.focus()
  })
}
