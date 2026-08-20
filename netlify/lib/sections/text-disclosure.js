// =============================================================================
// Text / Disclosure
// =============================================================================
//
// Figma: Text / Accordion (node 3343:4623) and Text / Tabs (node 2468:11557).
// Two SECTION wrappers, four plain FRAMEs, no COMPONENT and no variant
// properties anywhere — so the two designs are one primitive drawn twice, and
// this is one renderer with one enum rather than two sections.
//
// Content type: textDisclosure (contentful-migrations/35_textDisclosure.js).
// Items: disclosureItem (contentful-migrations/33_disclosureItem.js), linked and
// fetched in this fragment — never in a second request.
// Editor docs: docs/text-disclosure-usage.md.
//
// One DOM, two presentations
// --------------------------
// Both presentations emit the same markup: a list of items, each an item box
// holding a heading whose child is the trigger button, and the panel it
// controls. Presentation only ever changes CSS. That matters because the tabs
// design is a tab bar above 1080px and a stack of filled cards below it, and a
// layout that reflows at a breakpoint cannot have two different DOMs.
//
// Every panel is rendered *expanded*, with `aria-expanded="true"` and no
// `hidden`. That is the state that reads correctly with no JavaScript: all the
// copy is present and in reading order. src/app.js collapses to the first item
// once it runs, which is the enhancement.
//
// Semantics: this is the disclosure pattern (button + aria-expanded +
// aria-controls) in both presentations, not role="tab". The tabs design is an
// accordion below 1080px and an accordion again with JavaScript off, so a role
// that is only correct on one viewport with one script loaded would be wrong
// more often than right. See the note in the final report.
//
// =============================================================================

import { attrs, classNames, escapeHtml, inspect } from '../html.js'

export const contentType = 'TextDisclosure'

// The linked items come down nested here. `limit: 8` matches the array size
// validation on the content type, so an entry that passes validation is never
// truncated by the query.
export const fragment = `
  fragment textDisclosureFields on TextDisclosure {
    sys { id }
    presentation
    title
    # Aliased, and it has to be. Contentful composes every section fragment into
    # one page query, so two fragments selecting itemsCollection { items { body } }
    # land under the same response name — and mediaItem.body is Text (String)
    # where disclosureItem.body is RichText. GraphQL rejects the whole document:
    # 'subfields "body" conflict because they return conflicting types "String"
    # and "DisclosureItemBody"'. Aliasing the collection gives this one its own
    # response name. Any future item type with a RichText body needs the same.
    disclosuresCollection: itemsCollection(limit: 8) {
      items {
        sys { id }
        title
        body { json }
      }
    }
  }
`

// The editorial enum from the migration. Anything else an editor manages to save
// falls back to Accordion — the presentation both viewports share — rather than
// rendering an unstyled section.
const PRESENTATIONS = ['Accordion', 'Tabs']

// ids have to be unique on the page and valid in an id attribute. Contentful sys
// ids are alphanumeric, but this is defensive: an id is a place escaping cannot
// help, because a broken id silently breaks aria-controls rather than throwing.
function idBase (entryId) {
  return `sd_disclosure_${String(entryId || 'x').replace(/[^A-Za-z0-9_-]/g, '')}`
}

// The Figma chevron (components 800:134 down / 800:136 up) at its drawn 20x20.
// One glyph, rotated by CSS on aria-expanded, so the open and closed states
// cannot drift apart. Decorative: the trigger's accessible name is the label and
// its state is aria-expanded, so the icon has nothing left to say.
const CHEVRON = '<svg class="sd-text-disclosure__chevron" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M12 15.7a1.05 1.05 0 0 1-.74-.31l-6-6A1.05 1.05 0 0 1 6.74 7.9L12 13.16l5.26-5.26a1.05 1.05 0 0 1 1.48 1.48l-6 6a1.05 1.05 0 0 1-.74.32Z"/></svg>'

function renderItem (item, index, base, headingLevel, ctx) {
  const itemId = item.sys?.id
  const triggerId = `${base}_t${index}`
  const panelId = `${base}_p${index}`

  // ctx.richText returns already-escaped HTML; it is the only value in this file
  // interpolated raw. .sd-rich-text puts the block rhythm back that the reset
  // takes off — without it the panel renders as one solid slab.
  const body = `<div class="sd-text-disclosure__panel sd-rich-text"${attrs({
    id: panelId
  })}${inspect(itemId, 'body')}>${ctx.richText(item.body.json)}</div>`

  const trigger = `<button class="sd-text-disclosure__trigger" type="button" data-disclosure-trigger${attrs({
    id: triggerId,
    'aria-expanded': 'true',
    'aria-controls': panelId
  })}><span class="sd-text-disclosure__label"${inspect(itemId, 'title')}>${escapeHtml(item.title)}</span>${CHEVRON}</button>`

  const heading = `<h${headingLevel} class="sd-text-disclosure__heading">${trigger}</h${headingLevel}>`

  // Every panel renders expanded and unhidden, which is the state that reads
  // correctly with no JavaScript — all the copy present, in reading order.
  //
  // The --open class is a different thing, and only the first item gets it: it
  // draws nothing but the active tab indicator. Stamping it on every item put
  // the dark Neutral/100 bar under all three tabs at once before enhancement,
  // which reads as "everything is selected". Item 0 matches the frames, where
  // Figma draws the first tab active and no all-closed state. Panel visibility
  // does not depend on this class — that is the `hidden` attribute, set by the
  // behaviour — so the no-JS state still shows every panel.
  const openClass = index === 0 ? ' sd-text-disclosure__item--open' : ''

  return `<div class="sd-text-disclosure__item${openClass}" data-disclosure-item>${heading}${body}</div>`
}

export function render (data, ctx) {
  const id = data.sys?.id
  const presentation = PRESENTATIONS.includes(data.presentation) ? data.presentation : 'Accordion'
  const modifier = `sd-text-disclosure--${presentation.toLowerCase()}`

  // An item with no title has no trigger, and one with no body has nothing to
  // disclose — a control that does nothing. Both fields are required on
  // disclosureItem, so this only catches an entry saved before the validation
  // existed, or one whose body failed to resolve.
  const items = (data.disclosuresCollection?.items || [])
    .filter((item) => item && item.title && item.body?.json)

  // The wrapper drops empty sections, so a set with nothing in it renders
  // nothing rather than a band of padding around a lone heading.
  if (!items.length) return ''

  // The title, when there is one, is the section's h2 and the item labels
  // descend to h3. With no title — which is what both tabs frames draw — the
  // labels are the top level here, so they take h2 rather than skipping to h3.
  const headingLevel = data.title ? 3 : 2

  const title = data.title
    ? `<h2 class="sd-text-disclosure__title"${inspect(id, 'title')}>${escapeHtml(data.title)}</h2>`
    : ''

  const base = idBase(id)
  const list = items
    .map((item, index) => renderItem(item, index, base, headingLevel, ctx))
    .join('')

  return `<div class="${classNames('sd-text-disclosure', modifier)}" data-behaviour="text-disclosure"${attrs({
    'data-presentation': presentation.toLowerCase()
  })}${inspect(id, 'items')}>${title}<div class="sd-text-disclosure__list">${list}</div></div>`
}
