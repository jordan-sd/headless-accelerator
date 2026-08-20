// Text / List
//
// Figma: Text / List (node 2736:3088). A single stacked list of rows. Each row is
// a fixed marker box on the left — a numbered pill or an icon — and a two-line
// text column on the right: a bold row heading over a paragraph of copy.
//
// Four FRAMEs, two variants, one axis
// -----------------------------------
// The section holds exactly four plain FRAMEs: List-Numbers and List-Icons, each
// drawn at 1440 and at 393. There is no COMPONENT_SET, no
// componentPropertyDefinitions and no variantProperties anywhere in the section,
// so nothing here is a published Figma axis — the names are ours.
//
// The desktop/mobile pair is NOT a field. The tree is identical at both widths
// (the row never stacks the marker above the text); only scalars change, and the
// SCSS flips them at `type.$desktop-query` on its own.
//
// That leaves exactly one thing an editor decides: what marks each row. Hence one
// enum, `marker`, with two values in editorial language — Numbers / Icons. Not a
// `style` field with four values covering the viewports, and not two content
// types: everything else in the two frames (spacing, type, colours, layout) is
// byte-identical, and the space is on the free plan with 25 content types, hard
// limit.
//
// Why this is not a Rich Text field
// --------------------------------
// A list whose rows are a single text run would be better modelled as one
// RichText field with `ordered-list` / `unordered-list` enabled, the way
// 29_textContent.js does — that spends no content type slot. These rows are not
// single runs: every row has an `h3` row heading (title/small,
// --sd-primary-80) over a `p` of body copy (paragraph/large, --sd-neutral-100),
// and the Icons variant also carries per-row artwork. Rich Text cannot attach an
// icon to a list item, and a list-item heading is not a node type any list
// offers. So the rows are entries.
//
// The rows are `mediaItem`, the shared repeater item (31_mediaItem.js):
//   title = the row heading ("Prescription Required")
//   body  = the row copy underneath it
//   image = the row icon, drawn only by the Icons variant
// Do not add a Text / List-specific item type. The item type is shared on
// purpose and there is one slot left for the whole remaining library.
//
// The numeral is NOT a field
// --------------------------
// List-Numbers draws a literal "1".."6" inside its pill. That numeral is
// positional: the renderer counts the item's index in `items`. 31_mediaItem.js
// deliberately has no number field so that an editor cannot save 1 / 2 / 2 or
// leave the numbers stale after a reorder. Reorder the array and the numbers
// follow. The Icons variant simply draws the image instead of the numeral.
//
// The number must be rendered as visible text inside the pill rather than a
// `::marker`, because it carries its own fill (--sd-secondary-50) on its own
// pill (--sd-secondary-20) — but that is a renderer/SCSS concern, not a field.
//
// Not modelled, on purpose:
//   * The numerals, and the <ol> vs <ul> choice. Both follow from `marker`.
//   * Marker geometry: the 48/56px pill, the 48/64px icon box, the pill radius
//     and fills, the icon's --sd-primary-80 glyph colour. SCSS. An editor gets
//     to choose "numbers or icons", not a size or a colour.
//   * Every gap, pad and type step: items gap 32/40, row gap 16/24,
//     title→body gap 8, title/small, paragraph/large, title/medium on the
//     numeral. All fixed, all identical across both variants.
//   * The 1080px switch point. A foundation convention, not an editorial choice,
//     and nothing is drawn between 393 and 1440.
//   * Interactive states. None are drawn — no hover, focus, active or visited —
//     and no row is a link or a button. mediaItem's linkLabel / linkUrl exist for
//     other consumers and are ignored here; a linked row is undesigned and goes
//     back to the designer before it is built.
//   * Surface, vertical rhythm and content width of the band around the section.
//     Those belong to the `section` wrapper.
//
// See docs/text-list-usage.md and docs/section-authoring.md.

module.exports = function (migration) {
  const textList = migration.createContentType('textList')
    .name('Text / List')
    .description('A stacked list of rows, each with a numbered pill or an icon beside a row heading and a line of copy. Figma: Text / List.')
    .displayField('title')

  // Admin label only — this section draws no heading at either width, so there
  // is no rendered text to name the entry with. Required because it is the
  // display field: without it the entry list is a wall of "Untitled" and an
  // editor cannot tell two lists apart in the Section's reference picker.
  //
  // It is deliberately not rendered. If a heading over the list is wanted, that
  // is a Text / Header + Subhead entry above this one in the same Section, which
  // is how the Figma library composes headings onto headless sections.
  textList.createField('title').name('Internal Name').type('Symbol').required(true).validations([
    {
      'size': { 'max': 120 },
      'message': 'A short label for finding this entry again — it is not shown on the page.'
    }
  ])

  // The one axis the design varies: what marks each row.
  //
  // Required with a default rather than optional. Both values are fully drawn
  // treatments and there is no third "unmarked" drawing for the renderer to fall
  // back to, so an empty value would be an editorial state the design does not
  // have. Numbers is the default: it is the first frame in the Figma section, and
  // it needs nothing from the editor beyond the row text.
  //
  // Editorial language — what an editor sees on the page. Not `ol`/`ul`, not
  // `list-style`, not the SCSS modifier names.
  textList.createField('marker').name('Row Marker').type('Symbol').required(true).validations([
    {
      'in': ['Numbers', 'Icons'],
      'message': 'Numbers draws a numbered pill on each row; Icons draws the row\'s image.'
    }
  ]).defaultValue({ 'en-US': 'Numbers' })

  // The repeater. Links the shared `mediaItem` type from migration 31 — never a
  // locally defined item type. title = the row heading, body = the row copy,
  // image = the row icon (Icons only).
  //
  // Required: a Text / List with no items is an empty band.
  //
  // Minimum two — one row is not a list, and a single marker beside a heading and
  // a paragraph is Text / Content with an ornament.
  //
  // Maximum ten, for one reason: length. The drawn frames run to six rows
  // (Numbers) and three (Icons), and a stack of eleven or more rows on a 32/40px
  // gap has stopped being a list an eye can hold — that content wants a
  // different section (Text / Disclosure, or its own page), not a longer list.
  //
  // Two digits are NOT the reason, in case that is what the number ten looks
  // like: "10" fits the pill, which is 48/56px around a 24/32px numeral, and the
  // tenth row renders correctly. The cap is editorial, so it is ten and not nine.
  textList.createField('items').name('Rows').type('Array').required(true).items({
    'type': 'Link',
    'linkType': 'Entry',
    'validations': [
      {
        'linkContentType': ['mediaItem'],
        'message': 'Only Media Item entries belong in this list.'
      }
    ]
  }).validations([
    {
      'size': { 'min': 2, 'max': 10 },
      'message': 'Between 2 and 10 rows. One row is not a list, and past ten the stack stops reading as one list — that content wants a different section.'
    }
  ])

  textList.changeFieldControl('title', 'builtin', 'singleLine', {
    helpText: 'Not shown on the page — this section has no heading. It is the entry name in Contentful, so make it recognisable ("Home — how it works, 6 steps"). For a visible heading, add a Text / Header + Subhead entry above this one in the same Section.'
  })
  textList.changeFieldControl('marker', 'builtin', 'dropdown', {
    helpText: 'Numbers puts a numbered pill on each row — the numbers come from the order of the Rows list, so reorder to renumber. Icons puts the row\'s Image there instead; give every row an image before choosing it.'
  })
  textList.changeFieldControl('items', 'builtin', 'entryLinksEditor', {
    helpText: 'The rows, in the order they read. Each one is a Media Item: Title is the row heading, Body is the copy under it, and Image is the icon (used only when Row Marker is Icons). Leave Link Label and Link URL empty — rows are not clickable in this section. 2 to 10 rows.'
  })

  // Register the type on the section wrapper so editors can add it to a page.
  // This list is rebuilt whole each time, so it must name every section type
  // registered so far, in migration order. The repeater item types (mediaItem,
  // reviewItem, disclosureItem) are deliberately absent — they are added from
  // inside their parent section, never straight onto a page.
  migration.editContentType('section')
    .editField('components')
    .items({
      'type': 'Link',
      'linkType': 'Entry',
      'validations': [{ 'linkContentType': ['textContent', 'textHeaderSubhead', 'mediaTiles', 'textDisclosure', 'trustTeam', 'mediaMulticolumn', 'mediaContentMedia', 'mediaVideo', 'textList'] }]
    })
}
