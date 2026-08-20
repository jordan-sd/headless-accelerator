// =============================================================================
// Text / Comparison
// =============================================================================
//
// Figma: Text / Comparison (node 3332:2586). A centred two-run headline over an
// optional subhead, then a set of rows compared across two or more columns in
// one of four presentations.
//
// Content type: textComparison (contentful-migrations/42_textComparison.js).
// Editor docs: docs/text-comparison-usage.md.
//
// Eight plain FRAMEs, no Figma axis
// --------------------------------
// Comparison-Versus, Comparison-Cards, Comparison-Descriptive Table and
// Comparison-Simple Table, each drawn twice by hand at 1440 and 390. There is no
// COMPONENT_SET and no Device property anywhere in the section, so the
// desktop/mobile pair is not a field and not a variant: every difference between
// the two drawings is a responsive decision and lives in
// src/scss/sections/_text-comparison.scss, switching at $sd-type-breakpoint.
//
// Two shapes, four dressings
// --------------------------
// Versus and Cards are not tabular on the page — each column is a panel and its
// cells are a list, and the row labels are not drawn at all. Both Table
// presentations are genuinely tabular and emit a real <table> with
// <th scope="col"> headers and <th scope="row"> row labels, because the whole
// point of a comparison is that a cell is read back with the row and column it
// belongs to. That split is the only branch in this file; everything else about
// the four is CSS.
//
// The markers are not editorial. A cell's `state` chooses tick or cross and the
// column's `highlight` chooses the palette, so there is no icon field and no
// colour field — see the stylesheet for the four Figma dressings.
//
// The `table` field is a JSON Object, so Contentful validates nothing about it.
// Everything below therefore treats it as untrusted input: non-objects are
// dropped, columns are capped at the widest drawn grid, short rows are padded
// and long ones truncated, and a state that is not one of the three known
// values renders no marker rather than guessing one.
//
// Nothing in the section is interactive — no hover, focus, active or disabled
// frame exists in the file and no panel, card, column or cell is a link — so
// this section ships no JavaScript. The one focusable element is the table's
// scroll container, which exists so a keyboard can reach an overflowing table at
// all; see renderTable().
//
// =============================================================================

import { attrs, classNames, escapeHtml, inspect, variant } from '../html.js'

export const contentType = 'TextComparison'

// columnImages is positional against table.columns and the field caps at 4, so
// the collection limit is the same 4 — an entry that passes validation is never
// truncated here.
export const fragment = `
  fragment textComparisonFields on TextComparison {
    sys { id }
    presentation
    heading
    headingEmphasis
    subhead
    table
    columnImagesCollection(limit: 4) {
      items { url title description width height }
    }
  }
`

// The editorial enum from the migration, mapped onto class modifiers. An unknown
// value falls back to the field's own default rather than emitting a modifier
// with no styles behind it.
const PRESENTATIONS = {
  Versus: 'versus',
  Cards: 'cards',
  'Descriptive Table': 'descriptive-table',
  'Simple Table': 'simple-table'
}

const TABLES = ['descriptive-table', 'simple-table']

// The widest grid Figma draws (Simple Table). Documented in the content type but
// unenforceable on a JSON field, so it is enforced here.
const MAX_COLUMNS = 4

// The three states an editor can write, and the text a screen reader gets for a
// marker. "Partly" is only drawn by Simple Table; the other presentations have
// no grey-tick dressing, so it resolves to the cross there — which is what
// docs/text-comparison-usage.md promises an editor.
const STATE_LABELS = {
  yes: 'Yes',
  partly: 'Partly',
  no: 'No'
}

// -- Icon glyphs
//
// Both are stroked paths in currentColor with no fill, so one element can carry
// the circle (background) and the glyph (colour) and the stylesheet can dress
// them four ways without four sets of markup. aria-hidden because the state is
// announced by the visually hidden text beside it, not by the drawing.
const TICK = '<svg class="sd-text-comparison__glyph" width="12" height="9" viewBox="0 0 12 9" fill="none" aria-hidden="true" focusable="false"><path d="M1.2 4.7 4.4 7.8 10.8 1.2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'

const CROSS = '<svg class="sd-text-comparison__glyph sd-text-comparison__glyph--cross" width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true" focusable="false"><path d="M1.4 1.4 8.6 8.6M8.6 1.4 1.4 8.6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'

// JSON authored by hand holds whatever was typed. Strings and numbers are text;
// anything else (an object, an array, a boolean, null) is not, and is dropped
// rather than stringified into "[object Object]" on the page.
function text (value) {
  if (typeof value === 'string') return value.trim()
  if (typeof value === 'number' && Number.isFinite(value)) return String(value)
  return ''
}

// "partly" is drawn by Simple Table only. Anything unrecognised — including the
// "Yes" an editor will eventually type instead of "yes" — returns '' and draws
// no marker, because inventing one would state a fact the entry does not.
function state (value, presentation) {
  const key = typeof value === 'string' ? value.trim().toLowerCase() : ''

  if (!STATE_LABELS[key]) return ''
  if (key === 'partly' && presentation !== 'simple-table') return 'no'

  return key
}

// Cells are positional: a cell's column is its index in `cells` and nothing
// inside the cell. So a short row is padded with blanks rather than shifted, and
// a long one is truncated — either way column 2 stays column 2.
function cells (row, count, presentation) {
  const source = Array.isArray(row?.cells) ? row.cells : []

  return Array.from({ length: count }, (unused, index) => {
    const cell = source[index]
    const value = (cell && typeof cell === 'object') ? cell : {}

    return {
      state: state(value.state, presentation),
      title: text(value.title),
      value: text(value.value)
    }
  })
}

function normalise (table, presentation) {
  const source = (table && typeof table === 'object' && !Array.isArray(table)) ? table : {}

  // Columns are never filtered, only capped. Dropping a malformed column would
  // shift every cell after it into the wrong column, which is a silently wrong
  // comparison rather than a visibly incomplete one.
  const columns = (Array.isArray(source.columns) ? source.columns : [])
    .slice(0, MAX_COLUMNS)
    .map((column) => {
      const value = (column && typeof column === 'object') ? column : {}

      return {
        label: text(value.label),
        summary: text(value.summary),
        highlight: value.highlight === true
      }
    })

  const rows = columns.length
    ? (Array.isArray(source.rows) ? source.rows : []).map((row) => ({
      label: text(row?.label),
      cells: cells(row, columns.length, presentation)
    }))
    : []

  return { columns, rows }
}

// The marker plus its accessible name. The name is visually hidden text rather
// than an alt or an aria-label because the drawing is a CSS-dressed <span>, and
// an icon with no accessible name is an empty cell — which is most of the
// Simple Table.
function renderMarker (cellState) {
  if (!cellState) return ''

  const glyph = cellState === 'no' ? CROSS : TICK

  return `<span class="${classNames('sd-text-comparison__marker', `sd-text-comparison__marker--${cellState}`)}">${glyph}</span>` +
    `<span class="sr-only">${escapeHtml(STATE_LABELS[cellState])}</span>`
}

// Alt text comes from the asset's own Description. A Cards icon sits directly
// beside the card title it belongs to, so an asset with no description is
// decorative — and decorative means an empty alt, not a missing one, which is
// why it is written out here rather than passed through attrs(), which drops
// empty values by design. A Simple Table logo replaces its column's header text,
// so it falls back to that label rather than to '': an unnamed column header is
// unreadable.
function renderImage (asset, modifier, fallbackAlt) {
  if (!asset?.url) return ''

  const alt = asset.description || fallbackAlt || ''

  return `<img class="${classNames('sd-text-comparison__image', `sd-text-comparison__image--${modifier}`)}" alt="${escapeHtml(alt)}"${attrs({
    src: asset.url,
    width: asset.width,
    height: asset.height,
    loading: 'lazy',
    decoding: 'async'
  })}>`
}

// -- Versus
//
// Two facing panels. Each panel is one column's answers to every row, as a list
// of a bold title over a line of copy — the row labels are not drawn, which is
// why docs/text-comparison-usage.md tells editors to put that wording in each
// cell's `title` instead.
function renderVersusPanel (column, index, rows, level) {
  const items = rows.map((row) => {
    const cell = row.cells[index]
    if (!cell || (!cell.title && !cell.value)) return ''

    const title = cell.title
      ? `<span class="sd-text-comparison__feature-title">${escapeHtml(cell.title)}</span>`
      : ''

    const body = cell.value
      ? `<span class="sd-text-comparison__feature-body">${escapeHtml(cell.value)}</span>`
      : ''

    return `<li class="sd-text-comparison__feature">${renderMarker(cell.state)}` +
      `<span class="sd-text-comparison__feature-text">${title}${body}</span></li>`
  }).filter(Boolean).join('')

  const title = column.label
    ? `<h${level} class="sd-text-comparison__panel-title">${escapeHtml(column.label)}</h${level}>`
    : ''

  // The gradient bar under the panel title. Presentational, announced by
  // nothing, so it is an empty element assistive technology is told to skip
  // rather than a character or an image.
  const header = title
    ? `<div class="sd-text-comparison__panel-header">${title}<span class="sd-text-comparison__rule" aria-hidden="true"></span></div>`
    : ''

  const list = items
    ? `<ul class="sd-text-comparison__features">${items}</ul>`
    : ''

  if (!header && !list) return ''

  const classes = classNames(
    'sd-text-comparison__panel',
    column.highlight && 'sd-text-comparison__panel--highlight'
  )

  return `<div class="${classes}">${header}${list}</div>`
}

function renderVersus (columns, rows, level) {
  const panels = columns.map((column, index) => renderVersusPanel(column, index, rows, level))

  if (!panels.filter(Boolean).length) return ''

  // "VS" is a fixed literal, not content, and it is drawn between exactly two
  // panels — the only count Figma draws this presentation with. Three columns is
  // an undesigned entry, so it gets the panels without a separator rather than
  // two "VS" marks. aria-hidden: the panel titles carry the comparison, and the
  // word would be read between two headings as if it were one of them.
  const separator = panels.length === 2
    ? '<span class="sd-text-comparison__versus-mark" aria-hidden="true">VS</span>'
    : ''

  return `<div class="sd-text-comparison__panels">${panels[0]}${separator}${panels.slice(1).join('')}</div>`
}

// -- Cards
//
// The same two columns, drawn as summary cards: an icon, a title, a gradient
// rule, a bold summary line, then the cell values as a dotted list. `state` is
// not drawn here — every row takes its column's marker — so no visually hidden
// state text is emitted either.
function renderCard (column, index, rows, images, level) {
  const icon = renderImage(images[index], 'card-icon', '')

  const title = column.label
    ? `<h${level} class="sd-text-comparison__card-title">${escapeHtml(column.label)}</h${level}>`
    : ''

  const heading = title
    ? `<div class="sd-text-comparison__card-heading">${title}<span class="sd-text-comparison__rule" aria-hidden="true"></span></div>`
    : ''

  const summary = column.summary
    ? `<p class="sd-text-comparison__card-summary">${escapeHtml(column.summary)}</p>`
    : ''

  const head = (icon || heading || summary)
    ? `<div class="sd-text-comparison__card-head">${icon}${heading}${summary}</div>`
    : ''

  const items = rows.map((row) => {
    const value = row.cells[index]?.value
    if (!value) return ''

    return '<li class="sd-text-comparison__card-row"><span class="sd-text-comparison__dot" aria-hidden="true"></span>' +
      `<span class="sd-text-comparison__card-text">${escapeHtml(value)}</span></li>`
  }).filter(Boolean).join('')

  const list = items ? `<ul class="sd-text-comparison__card-list">${items}</ul>` : ''

  if (!head && !list) return ''

  const classes = classNames(
    'sd-text-comparison__card',
    column.highlight && 'sd-text-comparison__card--highlight'
  )

  return `<div class="${classes}">${head}${list}</div>`
}

function renderCards (columns, rows, images, level) {
  const cards = columns
    .map((column, index) => renderCard(column, index, rows, images, level))
    .filter(Boolean)
    .join('')

  if (!cards) return ''

  return `<div class="sd-text-comparison__cards">${cards}</div>`
}

// -- Descriptive Table and Simple Table
//
// A real <table>: <th scope="col"> for the column headers and <th scope="row">
// for each row label, so "Test from home, Sleep Doctor, Yes" is what a screen
// reader can read back. A grid of divs cannot express that, and the content is
// nothing but a row/column association.
//
// The label column's header slot is an empty <td>, not a <th>: it names nothing.
//
// Descriptive Table draws an icon and a short value in every cell. Simple Table
// is icon-only and ignores `value` — which is why the marker's visually hidden
// state text is not optional there.
function renderTable (columns, rows, images, presentation, name) {
  if (!rows.length) return ''

  const simple = presentation === 'simple-table'

  const headers = columns.map((column, index) => {
    // Simple Table replaces the first column's header text with a logo. The
    // column's label is still what names the header — it becomes the image's alt
    // when the asset carries no description of its own.
    const logo = simple ? renderImage(images[index], 'logo', column.label) : ''

    const content = logo || escapeHtml(column.label)

    return `<th scope="col" class="${classNames(
      'sd-text-comparison__col-header',
      column.highlight && 'sd-text-comparison__col-header--highlight'
    )}">${content}</th>`
  }).join('')

  const body = rows.map((row) => {
    const label = `<th scope="row" class="sd-text-comparison__row-label">${escapeHtml(row.label)}</th>`

    const cells = row.cells.map((cell, index) => {
      const value = (!simple && cell.value)
        ? `<span class="sd-text-comparison__cell-value">${escapeHtml(cell.value)}</span>`
        : ''

      return `<td class="${classNames(
        'sd-text-comparison__cell',
        columns[index]?.highlight && 'sd-text-comparison__cell--highlight'
      )}">${renderMarker(cell.state)}${value}</td>`
    }).join('')

    return `<tr class="sd-text-comparison__row">${label}${cells}</tr>`
  }).join('')

  const table = '<table class="sd-text-comparison__table">' +
    `<thead><tr><td class="sd-text-comparison__corner"></td>${headers}</tr></thead>` +
    `<tbody>${body}</tbody></table>`

  // The scroll container. A comparison table has a floor width — five columns of
  // real words do not compress to 390px, and Figma's own mobile frame is drawn
  // 700px wide inside a 390px viewport — so the overflow has to go somewhere,
  // and a page that scrolls sideways is worse than a box that does.
  //
  // role="group" plus a name so it is announced as something rather than an
  // anonymous box, and tabindex="0" because a scrollable box that cannot take
  // focus cannot be scrolled without a pointer. The focus ring is the global
  // :focus-visible one from foundation/_reset.scss — Figma specifies no focus
  // treatment anywhere in this section, so nothing is invented here.
  return `<div class="sd-text-comparison__scroller" role="group" tabindex="0"${attrs({
    'aria-label': name
  })}>${table}</div>`
}

// One presentation, one body. The two Table values share a renderer because they
// share a shape; Versus and Cards do not, because theirs is a list of panels.
function renderBody (presentation, columns, rows, images, level, name) {
  if (TABLES.includes(presentation)) {
    return renderTable(columns, rows, images, presentation, name)
  }

  if (presentation === 'cards') {
    return renderCards(columns, rows, images, level)
  }

  return renderVersus(columns, rows, level)
}

export function render (data) {
  const id = data.sys?.id
  const presentation = variant(PRESENTATIONS, data.presentation, 'Versus')
  const { columns, rows } = normalise(data.table, presentation)
  const images = data.columnImagesCollection?.items || []

  // The headline is one sentence set in two faces: a sans-serif opening run and
  // a serif closing run filled with the brand gradient. One <h2> holding two
  // inline spans keeps it a single heading for assistive technology, which is
  // what it reads as. The space between the runs is a real space so the
  // accessible name and any copied text do not run them together.
  const lead = data.heading
    ? `<span class="sd-text-comparison__heading-lead"${inspect(id, 'heading')}>${escapeHtml(data.heading)}</span>`
    : ''

  const emphasis = data.headingEmphasis
    ? `<span class="sd-text-comparison__heading-emphasis"${inspect(id, 'headingEmphasis')}>${escapeHtml(data.headingEmphasis)}</span>`
    : ''

  const heading = (lead || emphasis)
    ? `<h2 class="sd-text-comparison__heading">${[lead, emphasis].filter(Boolean).join(' ')}</h2>`
    : ''

  const subhead = data.subhead
    ? `<p class="sd-text-comparison__subhead"${inspect(id, 'subhead')}>${escapeHtml(data.subhead)}</p>`
    : ''

  const header = (heading || subhead)
    ? `<div class="sd-text-comparison__header">${heading}${subhead}</div>`
    : ''

  // Panel and card titles sit under the section heading, so they are h3 — unless
  // the entry has no heading, in which case they are the top level here and take
  // h2 rather than skipping a level.
  const level = heading ? 3 : 2

  // The accessible name for the table's scroll region, from the headline the
  // table sits under.
  const name = [data.heading, data.headingEmphasis].filter(Boolean).join(' ') || 'Comparison table'

  const inner = renderBody(presentation, columns, rows, images, level, name)

  const body = inner
    ? `<div class="sd-text-comparison__body"${inspect(id, 'table')}>${inner}</div>`
    : ''

  // The wrapper drops empty sections, so an entry whose table is empty or
  // malformed and which has no headline either renders nothing rather than a
  // band of padding around a gap.
  if (!header && !body) return ''

  const classes = classNames('sd-text-comparison', `sd-text-comparison--${presentation}`)

  return `<div class="${classes}">${header}${body}</div>`
}
