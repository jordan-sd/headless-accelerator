// =============================================================================
// Text / Header+Subhead
// =============================================================================
//
// Figma: Text / Header+Subhead (node 2465:11413). A centred two-run heading
// over a centred subhead, in two sizes — Large and Small — which differ only in
// the type steps used at each viewport.
//
// Content type: textHeaderSubhead (contentful-migrations/30_textHeaderSubhead.js).
// Editor docs: docs/text-header-subhead-usage.md.
//
// =============================================================================

import { escapeHtml, classNames, inspect } from '../html.js'

export const contentType = 'TextHeaderSubhead'

export const fragment = `
  fragment textHeaderSubheadFields on TextHeaderSubhead {
    sys { id }
    heading
    headingEmphasis
    subhead
    size
  }
`

// Figma publishes Large and Small; anything else an editor manages to save falls
// back to Large rather than rendering an unstyled section.
const SIZES = ['Large', 'Small']

export function render (data) {
  const id = data.sys?.id
  const size = SIZES.includes(data.size) ? data.size : 'Large'
  const modifier = `sd-text-header-subhead--${size.toLowerCase()}`

  // The Figma heading is one sentence set in two faces: the sans-serif opening
  // run, then a serif run filled with the brand gradient. One <h2> holding two
  // spans keeps it a single heading for assistive technology, which is what it
  // reads as. The whitespace between the spans is deliberate — it is collapsed
  // away by the flex layout but keeps the accessible name and copied text from
  // running the two runs together.
  const lead = data.heading
    ? `<span class="sd-text-header-subhead__lead"${inspect(id, 'heading')}>${escapeHtml(data.heading)}</span>`
    : ''

  const emphasis = data.headingEmphasis
    ? `<span class="sd-text-header-subhead__emphasis"${inspect(id, 'headingEmphasis')}>${escapeHtml(data.headingEmphasis)}</span>`
    : ''

  const heading = (lead || emphasis)
    ? `<h2 class="sd-text-header-subhead__heading">${[lead, emphasis].filter(Boolean).join(' ')}</h2>`
    : ''

  // Plain text, not rich text: the field is a Long Text one an editor types a
  // sentence into, so it is escaped and emitted as a single paragraph. Authored
  // newlines collapse, which matches the design — this section is one line of
  // support, and anything longer belongs in Text / Content.
  const subhead = data.subhead
    ? `<p class="sd-text-header-subhead__subhead"${inspect(id, 'subhead')}>${escapeHtml(data.subhead)}</p>`
    : ''

  // The wrapper drops empty sections, so a section with nothing in it must
  // render nothing rather than a band of padding around a gap.
  if (!heading && !subhead) return ''

  return `<div class="${classNames('sd-text-header-subhead', modifier)}">${heading}${subhead}</div>`
}
