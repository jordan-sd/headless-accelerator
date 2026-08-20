// =============================================================================
// Navigation / Page Nav
// =============================================================================
//
// Figma: Navigation / Page Nav (node 4697:3375). An in-page navigation bar — a
// row of links to headings further down the same page, with one link marked as
// the reader's current location.
//
// Content type: navigationPageNav (contentful-migrations/46_navigationPageNav.js).
// Editor docs: docs/navigation-page-nav-usage.md.
//
// Four plain FRAMEs, one axis
// ---------------------------
// The section holds Page Nav - Banner at 1440 and 390 and Page Nav - Pills at
// 1440 and 393. Not one of them is a COMPONENT_SET, so there is no published
// variant axis at all and specifically no Device axis: the desktop/mobile pairs
// are a diff between two hand-drawn frames, not a declaration. Everything that
// changes between them is a scalar — padding, gaps, pill height — so the
// responsive half lives entirely in the stylesheet and the only branch here is
// `presentation`.
//
// One DOM, two presentations
// --------------------------
// Both presentations emit the same markup: an optional heading, then a <nav>
// holding one list of links. Presentation only ever changes CSS. The Pills bar
// adds .sd-button classes to each link because those pills are instances of the
// published Buttons set (Size=Small, Color=White, Width=Narrow) and the Banner
// chips are plain FRAMEs that are not.
//
// Why there is no JavaScript
// --------------------------
// Every control here navigates, so every control is an <a href="#id">. Anchor
// scrolling, Tab order, Enter, middle-click, copy-link and history are the
// browser's, and `current` is authored data rather than something only a scroll
// observer could know — so this section is complete with no script. Scroll-spy
// highlighting is a possible enhancement over exactly this markup (move the same
// aria-current, honour prefers-reduced-motion) and is deliberately not shipped
// here; see the final report.
//
// =============================================================================

import { attrs, classNames, escapeHtml, inspect, variant } from '../html.js'

export const contentType = 'NavigationPageNav'

export const fragment = `
  fragment navigationPageNavFields on NavigationPageNav {
    sys { id }
    presentation
    heading
    navLabel
    links
  }
`

// The editorial enum from the migration. Anything else an editor manages to save
// falls back to the field's own default rather than emitting a modifier with no
// styles behind it.
const PRESENTATIONS = {
  Banner: 'banner',
  Pills: 'pills'
}

// The migration's default, restated. `navLabel` is required, so this only covers
// an entry saved before the validation existed — and an unnamed navigation
// landmark is the one failure this section exists to prevent, so it is never
// allowed to render without a name.
const DEFAULT_NAV_LABEL = 'On this page'

// Figma draws six links (Banner, Pills desktop) and five (Pills mobile). The
// content type documents 2–8; a JSON field cannot validate that, so the cap is
// enforced here and the rest dropped rather than overflowing the row further.
const MAX_LINKS = 8

// `links` is a JSON Object field, so it arrives parsed and Contentful has
// validated nothing about it. Hand-authored JSON holds whatever was typed:
// strings and numbers are text, anything else (object, array, boolean, null) is
// not and is dropped rather than stringified into "[object Object]" on the page.
function text (value) {
  if (typeof value === 'string') return value.trim()
  if (typeof value === 'number' && Number.isFinite(value)) return String(value)
  return ''
}

// This section navigates within the current page only — that is what the design
// draws and what the docs promise — so an off-page target is dropped rather than
// quietly rendered as a link that leaves the page.
//
// One leading `#` is trimmed, because an editor copying an href will paste one.
// A scheme (`https:`, `mailto:`, `tel:`), a protocol-relative `//` or a leading
// `/` are all off-page and rejected. Off-page links belong in the site header
// menu or a CTA.
function anchorId (value) {
  const raw = text(value).replace(/^#/, '').trim()

  if (!raw) return ''
  if (raw.startsWith('/')) return ''
  if (raw.includes('#')) return ''
  // A colon before the first slash is a scheme. Tested on the whole string
  // because a bare `mailto:x@y` has no slash at all.
  if (/^[A-Za-z][A-Za-z0-9.+-]*:/.test(raw)) return ''

  return raw
}

// Accepts the documented bare array and the `{ "links": [...] }` shape an object
// field invites, because that is the mistake the editor is most likely to make.
function normalise (value) {
  const source = Array.isArray(value)
    ? value
    : (Array.isArray(value?.links) ? value.links : [])

  let currentTaken = false

  return source
    .map((item) => {
      const link = (item && typeof item === 'object' && !Array.isArray(item)) ? item : {}
      const label = text(link.label)
      const anchor = anchorId(link.anchor)

      // A chip with no words is an empty pill and a link with no target is a
      // control that does nothing. Both are dropped.
      if (!label || !anchor) return null

      // At most one link is current, the first that asks. "Everything is the
      // current section" tells a reader nothing, and aria-current on several
      // links is worse than on none.
      const current = link.current === true && !currentTaken
      if (current) currentTaken = true

      return { label, anchor, current }
    })
    .filter(Boolean)
    .slice(0, MAX_LINKS)
}

// The Pills are instances of the published Buttons set — Size=Small,
// Color=White, Width=Narrow, Icon=None — so they take that component's classes
// straight rather than restating its geometry in this section's partial.
//
// The current pill deliberately carries NO colour modifier. Its Figma override
// pairs Secondary/60 with Neutral/10, which is not a published Button colour
// (Color=Orange is Secondary/40 + Neutral/100 at Default and only reaches
// Secondary/60 at State=Click), so the paint is a local modifier on this
// section. Adding `sd-button--white` as well would leave the published white
// hover and active states fighting a local default; leaving it off means nothing
// to fight.
function linkClasses (presentation, current) {
  return classNames(
    'sd-page-nav__link',
    current && 'sd-page-nav__link--current',
    presentation === 'pills' && 'sd-button',
    presentation === 'pills' && 'sd-button--small',
    presentation === 'pills' && 'sd-button--narrow',
    presentation === 'pills' && !current && 'sd-button--white'
  )
}

function renderLink (link, presentation) {
  // aria-current="location" rather than "page": these links point inside the
  // current page, not at it. It is what makes the white chip and the orange pill
  // mean something to a screen reader — a colour swap alone does not.
  // No safeUrl here, deliberately. anchorId() above is the guard: it strips a
  // leading `#`, then rejects anything with a scheme, a leading `/` or a second
  // `#`, so what reaches this line is already a bare fragment id and safeUrl's
  // scheme check can never fire. Wrapping it anyway escaped twice — safeUrl
  // escapes, then attrs escapes again — so an anchor containing `&` rendered as
  // `#a&amp;amp;b`. Over-escaped rather than under-escaped, so never an XSS, but
  // a broken link.
  const anchor = `<a class="${linkClasses(presentation, link.current)}"${attrs({
    href: `#${link.anchor}`,
    'aria-current': link.current ? 'location' : false
  })}>${escapeHtml(link.label)}</a>`

  return `<li class="sd-page-nav__item">${anchor}</li>`
}

export function render (data) {
  const id = data.sys?.id
  const presentation = variant(PRESENTATIONS, data.presentation, 'Banner')
  const links = normalise(data.links)

  // The wrapper drops empty sections, so a nav with no usable links renders
  // nothing rather than a band of gradient around a heading. A heading on its
  // own is a textHeaderSubhead entry.
  if (!links.length) return ''

  // Banner only. The Pills bar draws no heading in either frame, so the field is
  // ignored there rather than rendered somewhere the design has no room for it.
  //
  // It sits above the <nav>, not inside it: the landmark's accessible name comes
  // from navLabel, and a heading inside a named nav competes with that name.
  const heading = (presentation === 'banner' && data.heading)
    ? `<h2 class="sd-page-nav__heading"${inspect(id, 'heading')}>${escapeHtml(data.heading)}</h2>`
    : ''

  const items = links.map((link) => renderLink(link, presentation)).join('')

  // A real <nav> with a real name. A page carries several navigations — header,
  // footer, this one — and a screen reader's landmark list reads them back by
  // name, so an anonymous one is a coin flip.
  const nav = `<nav class="sd-page-nav__nav"${attrs({
    'aria-label': text(data.navLabel) || DEFAULT_NAV_LABEL
  })}${inspect(id, 'links')}>` +
    `<ul class="sd-page-nav__items">${items}</ul>` +
    '</nav>'

  return `<div class="${classNames('sd-page-nav', `sd-page-nav--${presentation}`)}">${heading}${nav}</div>`
}
