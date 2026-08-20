// =============================================================================
// Section registry
// =============================================================================
//
// One place that knows which section types exist. Adding a section means adding
// its module to SECTIONS below — the page query and the renderer both derive
// from this list, so there is no second place to update and no way for the query
// and the renderer to disagree about what a section needs.
//
// =============================================================================

import * as mediaContentMedia from './media-content-media.js'
import * as mediaMulticolumn from './media-multicolumn.js'
import * as mediaTiles from './media-tiles.js'
import * as mediaVideo from './media-video.js'
import * as navigationPageNav from './navigation-page-nav.js'
import * as promotionCtaBanner from './promotion-cta-banner.js'
import * as textComparison from './text-comparison.js'
import * as textContent from './text-content.js'
import * as textDisclosure from './text-disclosure.js'
import * as textHeaderSubhead from './text-header-subhead.js'
import * as textList from './text-list.js'
import * as trustTeam from './trust-team.js'

const SECTIONS = [
  mediaContentMedia,
  mediaMulticolumn,
  mediaTiles,
  mediaVideo,
  navigationPageNav,
  promotionCtaBanner,
  textComparison,
  textContent,
  textDisclosure,
  textHeaderSubhead,
  textList,
  trustTeam
]

const byContentType = new Map(SECTIONS.map((section) => [section.contentType, section]))

// Every registered fragment definition, for the top of the page query.
export function fragmentDefinitions () {
  return SECTIONS.map((section) => section.fragment.trim()).join('\n')
}

// The spreads that go inside `componentsCollection { items { ... } }`. Contentful
// returns a union there, so each concrete type needs its fragment spread.
export function fragmentSpreads () {
  return SECTIONS.map((section) => `...${fragmentName(section)}`).join('\n            ')
}

function fragmentName (section) {
  const match = section.fragment.match(/fragment\s+(\w+)\s+on/)
  if (!match) {
    throw new Error(`Section ${section.contentType} has no named fragment.`)
  }
  return match[1]
}

// Renders one component. An unregistered type is skipped rather than thrown:
// during the rebuild a Contentful environment still holds entries of types this
// codebase no longer renders, and one legacy entry should not 500 a whole page.
// It is logged so it is visible rather than silently missing.
export function renderComponent (item, ctx) {
  const section = byContentType.get(item.__typename)

  if (!section) {
    ctx.onUnknown?.(item.__typename, item.sys?.id)
    return ''
  }

  return section.render(item, ctx)
}

export function registeredContentTypes () {
  return [...byContentType.keys()]
}
