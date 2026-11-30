// =============================================================================
// Media / Multicolumn — rail behaviour
// =============================================================================
//
// Enhancement for the two presentations that render a rail: Carousel at both
// viewports, and Cards at three across, which is a grid on desktop and a
// swipeable rail on mobile. The other presentations are static and ship no
// JavaScript.
//
// What is already true before this runs: the track is a native horizontal
// scroller with scroll-snap, focusable and scrollable by touch, trackpad,
// scrollbar and keyboard, holding every item in reading order. Nothing here
// constructs that. The pagination dots and the prev/next arrows are the only
// parts that cannot work without a script, so the renderer emits them `hidden`
// and this file unhides them once it has bound them — a dead control is worse
// than an absent one.
//
// The arrows carry that one step further: they stay hidden until the rail
// actually has somewhere to scroll, and go back to hidden if a wider viewport
// makes every item fit. Two prev/next buttons that can never move the track are
// as dead as two unbound ones.
//
// Registration: add to the BEHAVIOURS map in src/app.js as
// `'media-multicolumn-carousel': initMediaMulticolumnRail`, keyed off the
// data-behaviour attribute netlify/lib/sections/media-multicolumn.js emits. That
// map is a shared file, so the integration step wires it rather than this one.
//
// =============================================================================

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'

function scrollBehaviour () {
  return window.matchMedia(REDUCED_MOTION).matches ? 'auto' : 'smooth'
}

export default function initMediaMulticolumnRail (root) {
  const track = root.querySelector('.sd-media-multicolumn__track')
  if (!track) return

  const items = Array.from(track.querySelectorAll('.sd-media-multicolumn__item'))
  if (!items.length) return

  const arrows = root.querySelector('[data-carousel-arrows]')
  const dots = root.querySelector('[data-carousel-dots]')
  const arrowButtons = arrows ? Array.from(arrows.querySelectorAll('[data-carousel-step]')) : []
  const dotButtons = dots ? Array.from(dots.querySelectorAll('[data-carousel-goto]')) : []

  // One card plus the gap, measured rather than assumed: the card width and the
  // gap both change at the breakpoint, and reading the DOM means the two never
  // have to be kept in sync with the stylesheet.
  const step = () => {
    if (items.length > 1) return Math.abs(items[1].offsetLeft - items[0].offsetLeft)
    return items[0].offsetWidth
  }

  const maxScroll = () => Math.max(0, track.scrollWidth - track.clientWidth)

  // Whether the rail has anywhere to go. The 1px slack absorbs sub-pixel
  // rounding on a track that fits exactly.
  const scrollable = () => maxScroll() > 1

  // The card whose left edge is nearest the current scroll position — which is
  // the one the dots should mark as current after a snap.
  const activeIndex = () => {
    let nearest = 0
    let smallest = Infinity

    items.forEach((item, index) => {
      const distance = Math.abs(item.offsetLeft - items[0].offsetLeft - track.scrollLeft)
      if (distance < smallest) {
        smallest = distance
        nearest = index
      }
    })

    return nearest
  }

  const syncState = () => {
    const index = activeIndex()

    // A rail whose items already fit has nothing for prev/next to do, and a
    // control that cannot act should be absent rather than a pair of dead
    // 40%-opacity buttons — the same principle the renderer applies by shipping
    // them `hidden` until this file binds them. Re-evaluated on every sync
    // rather than once at bind time, because the same rail becomes scrollable
    // at a narrower viewport and unscrollable again when it widens.
    if (arrows && arrowButtons.length) arrows.hidden = !scrollable()

    dotButtons.forEach((button, i) => {
      if (i === index) button.setAttribute('aria-current', 'true')
      else button.removeAttribute('aria-current')
    })

    // aria-disabled rather than the disabled attribute: a button that removes
    // itself from the tab order the moment it is used strands keyboard focus.
    arrowButtons.forEach((button) => {
      const direction = Number(button.dataset.carouselStep) || 1
      const atEnd = direction < 0
        ? track.scrollLeft <= 1
        : track.scrollLeft >= maxScroll() - 1
      button.setAttribute('aria-disabled', String(atEnd))
    })
  }

  arrowButtons.forEach((button) => {
    button.addEventListener('click', () => {
      if (button.getAttribute('aria-disabled') === 'true') return
      const direction = Number(button.dataset.carouselStep) || 1
      track.scrollBy({ left: direction * step(), behavior: scrollBehaviour() })
    })
  })

  dotButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const target = document.getElementById(button.dataset.carouselGoto)
      if (!target) return
      // scrollTo on the track rather than scrollIntoView on the card, which
      // would also scroll the page vertically to bring the section into view.
      const left = target.offsetLeft - items[0].offsetLeft
      track.scrollTo({ left, behavior: scrollBehaviour() })
    })
  })

  // The dots always have somewhere to send the reader; the arrows are unhidden
  // by syncState only while there is something to scroll.
  if (dots && dotButtons.length) dots.hidden = false

  track.addEventListener('scroll', () => {
    window.requestAnimationFrame(syncState)
  }, { passive: true })

  window.addEventListener('resize', syncState, { passive: true })

  syncState()
}
