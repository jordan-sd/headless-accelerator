// =============================================================================
// Text / Content
// =============================================================================
//
// Figma: Text / Content (node 2465:11498). Two variants, Large and Small, which
// differ only in the heading and body type steps.
//
// This is the reference section renderer — the shape every Phase 3 section
// follows. A section module exports exactly three things:
//
//   contentType  The GraphQL __typename, PascalCase.
//   fragment     A named GraphQL fragment on that type. The page query composes
//                every registered fragment into one request.
//   render       (data, ctx) -> HTML string. Pure. No fetching, no DOM.
//
// See docs/section-authoring.md.
//
// =============================================================================

import { escapeHtml, classNames, inspect } from '../html.js'

export const contentType = 'TextContent'

export const fragment = `
  fragment textContentFields on TextContent {
    sys { id }
    heading
    headingHighlight
    body { json }
    size
  }
`

// Figma publishes Large and Small; anything else an editor manages to save falls
// back to Large rather than rendering an unstyled section.
const SIZES = ['Large', 'Small']

export function render (data, ctx) {
  const id = data.sys?.id
  const size = SIZES.includes(data.size) ? data.size : 'Large'
  const modifier = `sd-text-content--${size.toLowerCase()}`

  // The Figma heading is two text runs in a row: an emphasised lead-in followed
  // by the rest. One <h2> with a span keeps it a single heading for assistive
  // technology, which is what it reads as.
  const highlight = data.headingHighlight
    ? `<span class="sd-text-content__highlight"${inspect(id, 'headingHighlight')}>${escapeHtml(data.headingHighlight)}</span> `
    : ''

  const heading = data.heading
    ? `<h2 class="sd-text-content__heading">${highlight}<span${inspect(id, 'heading')}>${escapeHtml(data.heading)}</span></h2>`
    : ''

  // ctx.richText is injected rather than imported so this module stays free of
  // platform dependencies — the edge function and the fixture renderer supply
  // their own. It returns already-escaped HTML, which is why it is interpolated
  // raw here and nowhere else in this file.
  const body = data.body?.json
    ? `<div class="sd-text-content__body sd-rich-text"${inspect(id, 'body')}>${ctx.richText(data.body.json)}</div>`
    : ''

  if (!heading && !body) return ''

  return `<div class="${classNames('sd-text-content', modifier)}">${heading}${body}</div>`
}
