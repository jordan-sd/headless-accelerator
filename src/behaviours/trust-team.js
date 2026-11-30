// =============================================================================
// Trust / Team — carousel behaviour
// =============================================================================
//
// Enhancement for the Horizontal Scroll layout only. The other four layouts are
// static and ship no JavaScript.
//
// What is already true before this runs: the track is a native horizontal
// scroller with scroll-snap, focusable and scrollable by touch, trackpad,
// scrollbar and keyboard, holding every team member in reading order. Nothing
// here constructs that. The prev/next arrows and the pagination dots are the
// only parts that cannot work without a script, so the renderer emits them
// `hidden` and this file unhides them once it has bound them — a dead control is
// worse than an absent one.
//
// Registration: add to the BEHAVIOURS map in src/app.js as
// `'trust-team-carousel': initTrustTeamCarousel`, keyed off the
// data-behaviour attribute netlify/lib/sections/trust-team.js emits. That map is
// a shared file, so the integration step wires it rather than this one.
//
// =============================================================================

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'

function scrollBehaviour () {
  return window.matchMedia(REDUCED_MOTION).matches ? 'auto' : 'smooth'
}

export default function initTrustTeamCarousel (root) {
  const track = root.querySelector('.sd-trust-team__track')
  if (!track) return

  const members = Array.from(track.querySelectorAll('.sd-trust-team__member'))
  if (!members.length) return

  const arrows = root.querySelector('[data-carousel-arrows]')
  const dots = root.querySelector('[data-carousel-dots]')
  const arrowButtons = arrows ? Array.from(arrows.querySelectorAll('[data-carousel-step]')) : []
  const dotButtons = dots ? Array.from(dots.querySelectorAll('[data-carousel-goto]')) : []

  // One card plus the gap, measured rather than assumed: the card width and the
  // gap both change at the breakpoint, and reading the DOM means the two never
  // have to be kept in sync with the stylesheet.
  const step = () => {
    if (members.length > 1) return Math.abs(members[1].offsetLeft - members[0].offsetLeft)
    return members[0].offsetWidth
  }

  const maxScroll = () => Math.max(0, track.scrollWidth - track.clientWidth)

  // The card whose left edge is nearest the current scroll position — which is
  // the one the dots should mark as current after a snap.
  const activeIndex = () => {
    const origin = track.scrollLeft + track.getBoundingClientRect().left
    let nearest = 0
    let smallest = Infinity

    members.forEach((member, index) => {
      const distance = Math.abs(member.getBoundingClientRect().left + track.scrollLeft - origin)
      if (distance < smallest) {
        smallest = distance
        nearest = index
      }
    })

    return nearest
  }

  const syncState = () => {
    const index = activeIndex()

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
      const left = target.offsetLeft - members[0].offsetLeft
      track.scrollTo({ left, behavior: scrollBehaviour() })
    })
  })

  if (arrows && arrowButtons.length) arrows.hidden = false
  if (dots && dotButtons.length) dots.hidden = false

  track.addEventListener('scroll', () => {
    window.requestAnimationFrame(syncState)
  }, { passive: true })

  window.addEventListener('resize', syncState, { passive: true })

  syncState()
}
