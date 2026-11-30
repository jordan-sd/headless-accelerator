// =============================================================================
// Client entry point
// =============================================================================
//
// Progressive enhancement only. Pages arrive fully rendered from the edge
// function, so nothing here fetches content and nothing here builds a section.
// Every behaviour attaches to markup that is already in the DOM and already
// works without it — the off-canvas panel's links are real links, a dropdown's
// children are a real list, a collapsed disclosure starts expanded.
//
// Behaviours are declared in markup with `data-behaviour="name"` and registered
// in BEHAVIOURS below.
//
// =============================================================================

import './scss/site.scss'

import initTrustTeamCarousel from './behaviours/trust-team.js'
import initMediaMulticolumnRail from './behaviours/media-multicolumn.js'
import initVideoFacade from './behaviours/media-video.js'
import initFooterAccordion from './behaviours/footer-accordion.js'

// -- Registry

const initialised = new WeakMap()

const BEHAVIOURS = {
  'offcanvas-toggle': initOffcanvasToggle,
  offcanvas: initOffcanvas,
  dropdown: initDropdown,
  disclosure: initDisclosure,
  'text-disclosure': initTextDisclosure,
  'trust-team-carousel': initTrustTeamCarousel,
  'media-multicolumn-carousel': initMediaMulticolumnRail,
  'video-facade': initVideoFacade,
  'footer-accordion': initFooterAccordion
}

// Idempotent: a behaviour is applied at most once per element, so re-enhancing
// after a live-preview swap cannot double-bind handlers.
function enhance (root = document) {
  root.querySelectorAll('[data-behaviour]').forEach((el) => {
    const applied = initialised.get(el) || new Set()

    el.dataset.behaviour.split(/\s+/).filter(Boolean).forEach((name) => {
      if (applied.has(name)) return
      const init = BEHAVIOURS[name]
      if (!init) return
      init(el)
      applied.add(name)
    })

    initialised.set(el, applied)
  })
}

// -- Off-canvas navigation

function offcanvasFor (toggle) {
  return document.getElementById(toggle.getAttribute('aria-controls'))
}

function setOffcanvasOpen (panel, open) {
  panel.hidden = !open
  // Locking the body prevents the page scrolling behind the overlay on iOS.
  document.body.style.overflow = open ? 'hidden' : ''

  // The panel is announced as a modal dialog, so the page behind it has to
  // actually be out of reach: `inert` removes it from the tab order and the
  // accessibility tree, which keeps focus inside the panel without a
  // hand-rolled Tab trap.
  Array.from(document.body.children).forEach((el) => {
    if (!el.contains(panel)) el.inert = open
  })

  document.querySelectorAll(`[aria-controls="${panel.id}"]`).forEach((toggle) => {
    toggle.setAttribute('aria-expanded', String(open))
  })

  if (open) {
    panel.querySelector('[data-behaviour="offcanvas-close"], a, button')?.focus()
  }
}

function initOffcanvasToggle (toggle) {
  toggle.addEventListener('click', () => {
    const panel = offcanvasFor(toggle)
    if (!panel) return
    const open = panel.hidden
    setOffcanvasOpen(panel, open)
    // Returning focus to the toggle on close is what makes the panel usable
    // with a keyboard rather than dumping focus back at the top of the page.
    if (!open) toggle.focus()
  })
}

function initOffcanvas (panel) {
  panel.querySelectorAll('[data-behaviour="offcanvas-close"]').forEach((button) => {
    button.addEventListener('click', () => {
      setOffcanvasOpen(panel, false)
      document.querySelector(`[aria-controls="${panel.id}"]`)?.focus()
    })
  })

  // Clicking the scrim, but not the panel itself.
  panel.addEventListener('click', (event) => {
    if (event.target === panel) setOffcanvasOpen(panel, false)
  })

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !panel.hidden) {
      setOffcanvasOpen(panel, false)
      document.querySelector(`[aria-controls="${panel.id}"]`)?.focus()
    }
  })
}

// -- Desktop dropdown

let dropdownCount = 0

function initDropdown (item) {
  const trigger = item.querySelector('.sd-nav__trigger')
  const panel = item.querySelector('.sd-nav__panel')
  if (!trigger || !panel) return

  // Ids are assigned here rather than server-side so two menus rendering the
  // same item can never collide.
  if (!panel.id) panel.id = `sd_dropdown_${++dropdownCount}`
  trigger.setAttribute('aria-controls', panel.id)

  const setOpen = (open) => {
    panel.hidden = !open
    trigger.setAttribute('aria-expanded', String(open))
  }

  trigger.addEventListener('click', () => setOpen(panel.hidden))

  // Any other dropdown opening, a click elsewhere, or Escape closes this one.
  document.addEventListener('click', (event) => {
    if (!item.contains(event.target)) setOpen(false)
  })

  item.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      setOpen(false)
      trigger.focus()
    }
  })
}

// -- Mobile disclosure
//
// Server-rendered expanded, because that is the state that reads correctly with
// no JavaScript. Collapsing here is the enhancement.

function initDisclosure (item) {
  const trigger = item.querySelector('.sd-offcanvas__trigger')
  if (!trigger) return

  trigger.setAttribute('aria-expanded', 'false')

  trigger.addEventListener('click', () => {
    const open = trigger.getAttribute('aria-expanded') === 'true'
    trigger.setAttribute('aria-expanded', String(!open))
  })
}

// -- Text / Disclosure
//
// One behaviour for both presentations of the Text / Disclosure section: the
// stacked accordion, and the tab set that is a tab bar above 1080px and the
// same stack of cards below it. The layout difference is entirely CSS, so there
// is one script rather than two.
//
// The edge function renders every panel expanded, with aria-expanded="true" and
// no `hidden`, because that is the state that reads correctly with no
// JavaScript — all the copy present, in reading order. Collapsing to the first
// item is the enhancement, which is why it happens here and not in the markup.

function initTextDisclosure (root) {
  const triggers = Array.from(root.querySelectorAll('[data-disclosure-trigger]'))
  if (!triggers.length) return

  const isTabs = root.dataset.presentation === 'tabs'

  const setOpen = (trigger, open) => {
    const panel = document.getElementById(trigger.getAttribute('aria-controls'))
    trigger.setAttribute('aria-expanded', String(open))
    if (panel) panel.hidden = !open
    // The open class is what draws the active tab indicator, so it has to track
    // aria-expanded rather than being set once.
    trigger.closest('[data-disclosure-item]')?.classList.toggle('sd-text-disclosure__item--open', open)
  }

  // Single-open. Figma draws item 1 open in all four frames and no all-closed
  // state, and the content model has no per-item flag — ordering is the control.
  triggers.forEach((trigger, index) => setOpen(trigger, index === 0))

  triggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const open = trigger.getAttribute('aria-expanded') === 'true'
      // A tab never deselects itself; a tab set with no panel showing is not a
      // state the design has. An accordion item does close on a second click,
      // because a disclosure button that cannot be collapsed is a broken
      // affordance whatever the file draws.
      if (open && isTabs) return
      triggers.forEach((other) => setOpen(other, other === trigger && !open))
    })
  })

  // Arrow keys move focus between the triggers; both axes, because the same
  // markup is a horizontal bar on one viewport and a vertical stack on the
  // other. Focus only — activation stays on Enter and Space, so arrowing along
  // a tab bar does not swap the panel out from under a screen reader.
  const STEP = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }

  root.addEventListener('keydown', (event) => {
    const index = triggers.indexOf(event.target)
    if (index === -1) return

    let next = null
    if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = triggers.length - 1
    else if (STEP[event.key]) next = (index + STEP[event.key] + triggers.length) % triggers.length

    if (next === null) return
    event.preventDefault()
    triggers[next].focus()
  })
}

// -- Contentful live preview
//
// Preview only. The edge function stamps data-preview on <body>, so production
// visitors never download the SDK — it is a dynamic import behind that check.
//
// On a change the page is re-requested from the edge function and the rendered
// regions are swapped in. That means one renderer implementation, on the server,
// rather than a second copy of every section shipped to the browser purely so
// preview can re-render. The fetch is of already-rendered HTML, not content, so
// the rule that the client never fetches page content still holds.

const SWAP_REGIONS = ['#site_header', 'main', '#site_footer']

async function refreshFromEdge () {
  const response = await fetch(window.location.href, {
    headers: { 'x-live-preview': '1' },
    cache: 'no-store'
  })
  if (!response.ok) return

  const next = new DOMParser().parseFromString(await response.text(), 'text/html')

  SWAP_REGIONS.forEach((selector) => {
    const current = document.querySelector(selector)
    const replacement = next.querySelector(selector)
    if (current && replacement) current.replaceWith(replacement)
  })

  enhance()
}

async function initLivePreview () {
  if (document.body.dataset.preview !== 'true') return

  const { ContentfulLivePreview } = await import('@contentful/live-preview')

  ContentfulLivePreview.init({
    locale: 'en-US',
    enableLiveUpdates: true,
    enableInspectorMode: true
  })

  // The SDK emits on every keystroke in the editor, so coalesce.
  let pending
  const schedule = () => {
    clearTimeout(pending)
    pending = setTimeout(() => { refreshFromEdge().catch(console.error) }, 300)
  }

  window.addEventListener('message', (event) => {
    if (event.data?.from === 'live-preview') schedule()
  })
}

// -- Boot

enhance()
initLivePreview().catch(console.error)

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/service-worker.js').catch((error) => {
      console.error('Service worker registration failed:', error)
    })
  })
}
