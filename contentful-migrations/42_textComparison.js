// Text / Comparison
//
// Figma: Text / Comparison (node 3332:2586). A centred two-run headline over a
// subtitle, then comparison data: rows of attributes set against two or more
// columns, in one of four presentations.
//
// Eight FRAMEs, four presentations, no Figma axis
// ----------------------------------------------
// The section holds eight plain FRAMEs named Comparison-Versus,
// Comparison-Cards, Comparison-Descriptive Table and Comparison-Simple Table,
// each drawn twice by hand at 1440 and at 390. There is no COMPONENT_SET, no
// componentPropertyDefinitions and no variantProperties anywhere in the section,
// so there is no published axis to mirror and the names below are ours.
//
// The desktop/mobile pair is NOT a field. Every difference between the two
// drawings of a presentation is a responsive decision — Cards going from a
// two-up row to a stack, the panel radius stepping 20px to 12px, the "VS"
// dropping out at mobile, the label column's asymmetric top padding — and lives
// in src/scss/sections/_text-comparison.scss, switching at $sd-type-breakpoint.
//
// One content type, one presentation enum
// ---------------------------------------
// The four frames look very different on the page, but they are four renderings
// of the same content: a set of columns, each with a header, and a set of rows
// compared across them. Versus puts the columns side by side as panels with a
// "VS" between; Cards gives each column an icon, a summary and a bulleted list
// and stacks them on mobile; Descriptive Table draws a white card with a label
// column plus icon-and-text cells; Simple Table draws an icon-only matrix with a
// logo over the first column. Same data, four dressings — so one editorial axis,
// one field, four values, and the enum is in editorial language, not frame names
// or CSS: `Versus`, `Cards`, `Descriptive Table`, `Simple Table`.
//
// Four content types would be four slots. The space is on the free plan with a
// hard 25-content-type limit and exactly ONE slot spare for the entire remaining
// library, so that is not available, and it would also be dishonest: swapping
// presentation should not mean re-entering the comparison.
//
// Why the table is a JSON Object and not a repeater item type
// ----------------------------------------------------------
// The data here is genuinely table-shaped: rows x columns, with a value and a
// yes/partly/no state in every cell. Modelled as entries that is a `comparisonRow`
// type and, because a row holds one cell per column, very likely a
// `comparisonCell` type under it — two slots when there is one, and the one left
// is for the whole remaining library. AGENTS.md's budget rule is explicit: prefer
// a field over a type, and only promote a repeater when the item has more than
// about three fields or needs reuse across entries. A cell has three keys and is
// meaningless outside its row, so it fails both tests.
//
// A cell-per-entry model is also miserable to author: a five-row, four-column
// Simple Table is twenty entries to create, publish and keep in order, where one
// wrong drag silently misaligns a column. One JSON document keeps the whole grid
// in one place, in one order, and makes the row/column alignment structural.
//
// Trade-off, stated plainly rather than discovered later:
//   * The JSON editor has no picker, no preview and no validation. Contentful
//     cannot enforce the shape, the column count or the `state` values, so the
//     renderer validates and drops malformed rows, and docs/text-comparison-usage.md
//     documents the shape with a worked example an editor can copy. An undocumented
//     JSON field is unusable; that doc is part of this migration, not an extra.
//   * Cell text cannot be rich text and cannot carry a link. Neither is drawn.
// If comparison rows ever need reuse across entries or per-cell rich text, the
// fix is a real content type — and that is a budget conversation about the last
// slot, not a change to make quietly.
//
// Images are a real asset array, not URLs in the JSON
// --------------------------------------------------
// Two presentations put artwork over a column: Cards draws a 64/48px icon above
// each card title, Simple Table draws a raster logo (Sleepio) in the first
// column's header slot. Those are Contentful assets in `columnImages`, positional
// against `table.columns`, rather than URL strings inside the JSON — assets get
// the Images API, the media library and an asset Description to carry alt text,
// none of which a pasted URL has. One source of truth: there is deliberately no
// iconUrl/logoUrl key in the JSON.
//
// Rendered semantics the renderer owes this model
// ----------------------------------------------
//   * `Descriptive Table` and `Simple Table` must emit a real <table>: a <thead>
//     of <th scope="col"> column headers, and each row's label as
//     <th scope="row">. A grid of divs is not acceptable — the whole content is
//     a comparison and a screen reader user needs the row/column association.
//   * `Simple Table` cells are icon-only, so every cell needs visually hidden
//     text for its state ("Yes" / "Partly" / "No"). An icon with no accessible
//     name is an empty cell.
//   * `Versus` and `Cards` are not tabular on the page: render each column as a
//     panel with its cells as a <ul>. Row labels are ignored there (see `table`).
//   * The tick/cross/dot markers come from `state` and the column's `highlight`
//     flag. They are never an editor-chosen icon.
//
// Not modelled, on purpose:
//   * Every colour in the spec — the per-presentation frame fills
//     (--sd-neutral-10 / --sd-primary-10 / --sd-primary-20), the panel and column
//     surfaces, the four icon dressings, the --sd-secondary-40 border that only
//     Simple Table uses. Design system, SCSS. An editor picks which column is
//     highlighted, not what highlighting looks like.
//   * The Gradient/1 text fill on the headline's second run and on the 100x6
//     rules. An editor writes the words.
//   * The 20px/12px radii, all three shadows, the pill radius, and every gap and
//     pad in the spec tables.
//   * Type steps and the 1080px switch. Foundation convention.
//   * Interactive states. None exist in the file — no hover, focus, active or
//     disabled frame, and nothing in the section is a link or a button. A
//     clickable column or a scrollable mobile table needs its focus treatment
//     specified by the designer before it is built.
//   * The surface, vertical rhythm and content width of the band. Those belong to
//     the parent `section` entry.
//
// See docs/text-comparison-usage.md and docs/section-authoring.md.

module.exports = function (migration) {
  const textComparison = migration.createContentType('textComparison')
    .name('Text / Comparison')
    .description('Rows of attributes compared across two or more columns, in one of four presentations: two facing panels, two summary cards, or a descriptive or icon-only table. Figma: Text / Comparison.')
    .displayField('heading')

  // The one axis the design varies. Required with a default: all four are fully
  // drawn treatments and there is no undrawn fallback, so an empty value would be
  // an editorial state the design does not have. Versus is the default — the
  // first frame in the Figma section and the one that needs the least data.
  //
  // Editorial language. Not the frame names, not a CSS modifier: an editor
  // chooses how the comparison reads, and the SCSS owns the rest.
  textComparison.createField('presentation').name('Presentation').type('Symbol').required(true).validations([
    {
      'in': ['Versus', 'Cards', 'Descriptive Table', 'Simple Table'],
      'message': 'Versus and Cards draw two facing panels; the two Table values draw a real table with a label column.'
    }
  ]).defaultValue({ 'en-US': 'Versus' })

  // The headline's first run — Lato, brand ink. Required: all eight frames open
  // with it and the section reads as an orphaned table without it. Display field,
  // so it is also how the entry is found in the Section's reference picker.
  textComparison.createField('heading').name('Heading').type('Symbol').required(true)

  // The closing run of the same sentence, in the serif face filled with the brand
  // gradient. Optional — leave it empty and the headline renders in one face.
  // Same field name and shape as 39_mediaContentMedia.js and 40_mediaVideo.js so
  // the three behave alike for an editor.
  textComparison.createField('headingEmphasis').name('Heading Emphasis').type('Symbol').required(false).validations([
    {
      'size': { 'max': 80 },
      'message': 'The last few words of the heading, not a second sentence.'
    }
  ])

  // The subtitle under the headline. Long Text with no Rich Text: every frame
  // draws one centred line of plain copy at subtitle/small, and Rich Text would
  // offer lists, headings and quotes this section has no styles for. Optional —
  // the headline stands alone.
  textComparison.createField('subhead').name('Subhead').type('Text').required(false).validations([
    {
      'size': { 'max': 300 },
      'message': 'One or two lines — it sits centred under the heading.'
    }
  ])

  // The comparison itself. See the header for why this is JSON and not a
  // repeater, and docs/text-comparison-usage.md for the copy-and-edit example.
  //
  // Required: this content type is the comparison. Without it there is a headline
  // and an empty band, which is Text / Header + Subhead.
  //
  // Shape — one object with `columns` and `rows`:
  //
  //   {
  //     "columns": [
  //       { "label": "Sleep Doctor", "highlight": true,
  //         "summary": "Everything in one place" },
  //       { "label": "A walk-in clinic" }
  //     ],
  //     "rows": [
  //       {
  //         "label": "Board-certified sleep physician",
  //         "cells": [
  //           { "state": "yes", "title": "Always included",
  //             "value": "Every plan is reviewed by a clinician." },
  //           { "state": "no",  "title": "Not guaranteed",
  //             "value": "You see whoever is on shift." }
  //         ]
  //       }
  //     ]
  //   }
  //
  // columns[]  label      required. The panel title (Versus), card title (Cards)
  //                       or column header (both Tables). Also the accessible
  //                       name when a columnImages logo is drawn instead of text.
  //            highlight  optional boolean, default false. Marks the emphasised
  //                       column: the tinted positive panel in Versus/Cards, the
  //                       --sd-secondary-20 first column in both Tables. At most
  //                       one column should set it.
  //            summary    optional. Cards only — the bold line under the card
  //                       title. Ignored by the other three.
  //   Versus, Cards and Descriptive Table are drawn with exactly 2 columns;
  //   Simple Table with 4. Documented, not enforceable: JSON fields take no
  //   Contentful validations, so the renderer caps at 4 and drops the rest.
  //
  // rows[]     label      the row attribute. Required for both Table
  //                       presentations, where it renders as <th scope="row">.
  //                       Ignored by Versus and Cards, whose panels are lists
  //                       with per-cell titles rather than a shared label column.
  //            cells      required, one per column, in the same order as
  //                       `columns`. A short row is padded with empty cells; a
  //                       long one is truncated.
  //
  // cells[]    state      "yes" | "partly" | "no". Chooses the marker: tick,
  //                       grey tick, or cross. Required by both Tables and by
  //                       Versus. Cards ignores it and dots each row from its
  //                       column's `highlight`. "partly" is drawn only by Simple
  //                       Table; elsewhere it falls back to the "no" marker.
  //            title      optional. Versus only — the bold first line of the
  //                       feature row, above `value`.
  //            value      the cell text. Required by Versus, Cards and
  //                       Descriptive Table. Simple Table is icon-only and
  //                       ignores it.
  //
  // All of `label`, `title` and `value` are plain strings and are escaped on
  // output like any other author-supplied text.
  textComparison.createField('table').name('Comparison Table').type('Object').required(true)

  // Column artwork, positional against `table.columns`: the first asset belongs
  // to the first column. Read by Cards (the 64/48px icon above the card title)
  // and by Simple Table (the logo in the first column's header, replacing its
  // text). Versus and Descriptive Table draw no column artwork and ignore it.
  //
  // Optional and all-or-nothing per presentation: for Cards, supply an image for
  // both columns or neither, or one card sits higher than the other. Max 4, the
  // widest drawn grid.
  //
  // An array of real assets rather than URLs in the JSON — see the header. Alt
  // text comes from each asset's own Description field; leave it empty for a
  // decorative Cards icon, and write the brand name for a Simple Table logo.
  textComparison.createField('columnImages').name('Column Images').type('Array').required(false).items({
    'type': 'Link',
    'linkType': 'Asset',
    'validations': [
      {
        'linkMimetypeGroup': ['image'],
        'message': 'Images only — SVG for icons, SVG or transparent PNG for logos.'
      }
    ]
  }).validations([
    {
      'size': { 'max': 4 },
      'message': 'One image per column, up to four — the same order as the columns in Comparison Table.'
    }
  ])

  textComparison.changeFieldControl('presentation', 'builtin', 'dropdown', {
    helpText: 'How the comparison reads. Versus: two facing panels with VS between them, each row a titled feature with a tick or a cross. Cards: two summary cards with an icon, a summary line and a bulleted list, stacked on mobile. Descriptive Table: a white table card with a label column and cells that show an icon and a short value. Simple Table: an icon-only matrix, up to four columns, with a logo over the first. All four use the same Comparison Table content.'
  })
  textComparison.changeFieldControl('heading', 'builtin', 'singleLine', {
    helpText: 'The opening words of the heading, in the sans-serif face. This is also the entry name in Contentful, so make it recognisable.'
  })
  textComparison.changeFieldControl('headingEmphasis', 'builtin', 'singleLine', {
    helpText: 'Optional. The closing words of the same sentence, in the serif face with the brand gradient. Write it as a continuation of the Heading, not a repeat.'
  })
  textComparison.changeFieldControl('subhead', 'builtin', 'multipleLine', {
    helpText: 'Optional. One centred supporting line under the heading. Plain text — no links or formatting.'
  })
  textComparison.changeFieldControl('table', 'builtin', 'objectEditor', {
    helpText: 'The comparison data: { "columns": [...], "rows": [...] }. Each row needs one cell per column, in the same order as the columns. Copy the worked example from docs/text-comparison-usage.md and edit it — there is no validation here, so a typo is a broken section. Cell state is "yes", "partly" or "no".'
  })
  textComparison.changeFieldControl('columnImages', 'builtin', 'assetLinksEditor', {
    helpText: 'Optional. One image per column, in the same order as the columns in Comparison Table. Used as the card icon by Cards and as the first column\'s logo by Simple Table; Versus and Descriptive Table ignore it. Write the alt text in each asset\'s own Description field.'
  })

  // Register the type on the section wrapper so editors can add it to a page.
  // This list is rebuilt whole each time, so it must name every section type
  // registered so far, in migration order. The shared repeater item types
  // (mediaItem, reviewItem, disclosureItem) are deliberately absent — they are
  // added from inside their parent section, never straight onto a page.
  migration.editContentType('section')
    .editField('components')
    .items({
      'type': 'Link',
      'linkType': 'Entry',
      'validations': [{ 'linkContentType': ['textContent', 'textHeaderSubhead', 'mediaTiles', 'textDisclosure', 'trustTeam', 'mediaMulticolumn', 'mediaContentMedia', 'mediaVideo', 'textList', 'textComparison'] }]
    })
}
