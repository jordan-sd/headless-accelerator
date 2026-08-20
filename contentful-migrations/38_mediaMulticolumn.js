
// Media / Multicolumn
//
// Figma: Media / Multicolumn (node 2215:4089). A centred two-run header over a
// row of repeated items — a numbered step, a photo-and-text column, a card, or a
// swipeable card rail.
//
// Fourteen top-level FRAMEs = eight hand-named "variants", most drawn twice
// (desktop 1440 / mobile 390-393). There is no COMPONENT_SET anywhere in the
// section and no componentPropertyDefinitions, so none of these are Figma
// variant axes we can mirror — every name below is ours. The desktop/mobile pair
// inside each variant is NOT a field either: the breakpoint is
// `$sd-type-breakpoint: 1080px` in _tokens.scss and the SCSS owns the switch.
//
// Eight variants, four fields, one content type
// --------------------------------------------
// The eight drawings are not eight things. They are one thing — a header over a
// list of items — with three or four independent switches thrown:
//
//   Figma variant              presentation    stepNumbers  itemMedia  columns
//   Multicolumn-Number         Columns         true         false      3
//   Multicolumn-Media          Columns         false        true       3
//   Multicolumn-Number + Media Columns         true         true       3
//   Multicolumn-Media Cards    Cards           false        true       3
//   Multicolumn-Full Image C.  Cards           false        true       4
//   Multicolumn-Carousel       Carousel        false        true       4
//   Multicolumn-Content Cards  Cards           false        false      2
//   Multicolumn-Framed Image C Framed Cards    false        true       4
//
// So it is one enum plus two booleans plus a column count — not one eight-value
// `style` enum (which would make an editor pick "Number + Media" as if it were
// unrelated to "Number"), and not eight content types (the space is on the free
// plan, 25 types, hard limit).
//
// Media Cards and Full Image Cards collapse onto the same row on purpose: the
// spec itself records them as "the same card pattern under two names", drawn at
// two viewports with two column counts. Framed Cards does NOT collapse into
// them — its tile is a different object (inset image slot on gradient 2, no body
// copy, and a full re-layout into a 68px-tall list row on mobile), so it is a
// fourth presentation rather than a card with a flag on it.
//
// The step number is not a field, here or on the item
// --------------------------------------------------
// `stepNumbers` says *whether* the badges render. The numerals themselves are
// positional — the renderer counts the items in `items`. 31_mediaItem.js has no
// number field precisely so that reordering the list cannot leave 1 / 2 / 2
// behind. Reorder the array and the numbers follow.
//
// The items are `mediaItem` entries (31_mediaItem.js), the shared repeater item,
// which already names this section as its first consumer: title = the step
// title, body = the step description, image = the step image, linkLabel /
// linkUrl = the Content Cards button. Do not add a Multicolumn-specific item
// type; the item type is shared on purpose and there is no slot for another.
//
// Not modelled, on purpose:
//   * The step numerals (positional, see above) and the carousel pager dots and
//     prev/next arrows — both counted from `items` by the renderer. An editor
//     never types a dot count, and a field for it would go stale the moment an
//     item is added.
//   * Which pager dot starts active. The 2nd dot is filled in the Figma frame to
//     show the state, not to set one.
//   * Every colour, type step, gap and shadow: the --sd-primary-80 badge and its
//     mobile 2px border, the 12/16/20px card radii, --sd-shadow-primary-light-30
//     on cards, --sd-shadow-secondary-light-50 on framed tiles, the alternating
//     --sd-primary-20 / --sd-secondary-20 Content Card fills, the blue/orange
//     button treatment, the PT Serif gradient run on the heading and on the
//     "Discover" eyebrow. All SCSS. An editor gets words, not a colour picker.
//   * The image crops (3:2, 1:1, the 88x52 mobile framed slot) and the deliberate
//     card-rail overflow on mobile. Decided by presentation, not by an editor.
//   * Surface, vertical rhythm and content width of the band around the
//     section — those belong to the `section` wrapper.
//   * Hidden layers: the "Results Subtitle", the Media variant's switched-off
//     step-number containers, the card descriptions and "Learn More" links in
//     Media Cards / Full Image Cards, the "EXPLORE ALL TOPICS" link, the product
//     and team-member card alternates in Content Cards, and the wave vector in
//     Framed Image Cards. Drawn but switched off — do not build unless asked.
//
// See docs/media-multicolumn-usage.md and docs/section-authoring.md.

module.exports = function (migration) {
  const mediaMulticolumn = migration.createContentType('mediaMulticolumn')
    .name('Media / Multicolumn')
    .description('A centred two-part heading over a row of repeated items: numbered steps, image columns, cards or a swipeable card rail. Figma: Media / Multicolumn.')
    .displayField('heading')

  // The presentation axis, and the main reason this type exists.
  //
  // Required with a default rather than optional: all four values are fully
  // drawn treatments and there is no fifth "unset" drawing for the renderer to
  // fall back to, so an empty value would be an editorial state the design does
  // not have. Columns is the default because it is the first three frames in the
  // Figma section and the arrangement 31_mediaItem.js was modelled against.
  //
  // Editorial language — what an editor sees on the page. Not `grid`, not
  // `overflow-x: auto`, not the SCSS modifier names.
  mediaMulticolumn.createField('presentation').name('Presentation').type('Symbol').required(true).validations([
    {
      'in': [
        'Columns',
        'Cards',
        'Framed Cards',
        'Carousel'
      ],
      'message': 'Choose one of the four drawn treatments.'
    }
  ]).defaultValue({ 'en-US': 'Columns' })

  // Axis 2: the numbered badge above each item. A Boolean and not an enum
  // because the design draws exactly two states — badge or no badge — and the
  // numerals inside it are positional, never typed.
  //
  // Off by default: six of the eight drawn variants have no badge, and a badge
  // on a set of items that are not a sequence is actively misleading. Only the
  // Columns presentation draws it; the card treatments ignore it.
  mediaMulticolumn.createField('stepNumbers').name('Show Step Numbers').type('Boolean').required(false).defaultValue({ 'en-US': false })

  // Axis 3: whether each item shows its image. Explicit rather than inferred
  // from "did the editor attach an image": Content Cards is a deliberately
  // text-only treatment, and an editor who leaves one image off a four-item row
  // wants a gap fixed, not the whole section silently changing shape.
  //
  // On by default — six of the eight variants show media, and this is the
  // Media family.
  mediaMulticolumn.createField('itemMedia').name('Show Item Media').type('Boolean').required(false).defaultValue({ 'en-US': true })

  // Axis 4: how many items sit across one desktop row. Figma genuinely varies
  // it — 3 (Number, Media, Number + Media, Media Cards), 4 (Full Image Cards,
  // Carousel, Framed Image Cards) and 2 (Content Cards) — so it is a field
  // rather than a constant per presentation.
  //
  // Integer with a fixed set, not a free number: 5-across has no drawn width and
  // 1-across is a different section. Mobile ignores this entirely; every
  // treatment stacks or scrolls on its own below 1080px.
  mediaMulticolumn.createField('columns').name('Columns').type('Integer').required(false).validations([
    {
      'in': [2, 3, 4],
      'message': 'Two, three or four across at desktop width. Mobile stacks or scrolls regardless.'
    }
  ]).defaultValue({ 'en-US': 3 })

  // Drawn above the heading. Framed Image Cards shows it ("Discover", PT Serif
  // with the brand gradient); the Number / Media / Number + Media frames draw a
  // "How it works" eyebrow but switch it off. The gap for it exists at both
  // viewports, so it is an optional slot rather than a field we leave out: fill
  // it and the line renders, leave it empty and the header closes up.
  mediaMulticolumn.createField('eyebrow').name('Eyebrow').type('Symbol').required(false).validations([
    {
      'size': { 'max': 60 },
      'message': 'A few words — "Discover", "How it works".'
    }
  ])

  // Run 1 of the heading — the sans-serif opening words. Same shape as
  // 30_textHeaderSubhead.js and 34_mediaTiles.js. Every one of the fourteen
  // frames opens with this line, so the section is broken without it.
  mediaMulticolumn.createField('heading').name('Heading').type('Symbol').required(true)

  // Run 2 — the serif, gradient-filled closing words. Optional: a single-run
  // heading still renders, it just loses the flourish.
  mediaMulticolumn.createField('headingEmphasis').name('Heading Emphasis').type('Symbol').required(false)

  // The centred line under the heading. Long Text rather than Rich Text: it is
  // one sentence in every frame that has it, and Rich Text would offer headings,
  // lists and quotes that this section styles none of.
  //
  // Optional — the Number and Media frames draw it switched off, and Framed
  // Image Cards has an eyebrow above the heading and nothing below it.
  mediaMulticolumn.createField('subhead').name('Subhead').type('Text').required(false).validations([
    {
      'size': { 'max': 300 },
      'message': 'Keep the subhead to a sentence or two — around 300 characters.'
    }
  ])

  // The repeater. Links the shared `mediaItem` type from migration 31 — never a
  // locally defined item type. title = the step / card title, body = the
  // description, image = the step image or card photo, linkLabel / linkUrl = the
  // Content Cards button.
  //
  // Required: a Multicolumn with no items is a heading on an empty band.
  //
  // Minimum two — one column is not a multicolumn, and Content Cards is drawn as
  // exactly two. Maximum eight comes from the design: the widest drawn row is
  // four across, and the mobile carousel pager tops out at eight dots before it
  // stops being usable.
  mediaMulticolumn.createField('items').name('Items').type('Array').required(true).items({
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
      'size': { 'min': 2, 'max': 8 },
      'message': 'Between 2 and 8 items. One item is not a multicolumn, and more than 8 overflows the widest drawn row and the mobile pager.'
    }
  ])

  mediaMulticolumn.changeFieldControl('presentation', 'builtin', 'dropdown', {
    helpText: 'Columns lays the items straight on the section background. Cards puts each one in an elevated white card. Framed Cards uses the inset gradient-backed image tile, and becomes a compact list on mobile. Carousel is a swipeable rail with arrows on desktop and dots on mobile.'
  })
  mediaMulticolumn.changeFieldControl('stepNumbers', 'builtin', 'boolean', {
    helpText: 'Draws a numbered badge above each item. The numbers come from the order of the Items list — 1, 2, 3 — so reorder the list to renumber. Only the Columns presentation draws them.',
    trueLabel: 'Numbered',
    falseLabel: 'No numbers'
  })
  mediaMulticolumn.changeFieldControl('itemMedia', 'builtin', 'boolean', {
    helpText: 'Shows each item\'s Image. Turn it off for a text-only row (the Content Cards look). Items with no image leave a gap rather than reflowing.',
    trueLabel: 'Show images',
    falseLabel: 'Text only'
  })
  mediaMulticolumn.changeFieldControl('columns', 'builtin', 'dropdown', {
    helpText: 'How many items sit across one row at desktop width. Mobile stacks or scrolls whatever you choose. Pick a count that divides your item list evenly, or the last row is short.'
  })
  mediaMulticolumn.changeFieldControl('eyebrow', 'builtin', 'singleLine', {
    helpText: 'Optional. A short label above the heading — "Discover". Renders in the serif face with the brand gradient.'
  })
  mediaMulticolumn.changeFieldControl('heading', 'builtin', 'singleLine', {
    helpText: 'The opening words of the heading, in the sans-serif face. This is also the entry name in the Contentful entry list, so make it recognisable.'
  })
  mediaMulticolumn.changeFieldControl('headingEmphasis', 'builtin', 'singleLine', {
    helpText: 'Optional. The closing words of the same heading, continuing the sentence. Renders in the serif face with the brand gradient. One or two words.'
  })
  mediaMulticolumn.changeFieldControl('subhead', 'builtin', 'multipleLine', {
    helpText: 'Optional. A centred supporting line under the heading. Plain text — no links or formatting.'
  })
  mediaMulticolumn.changeFieldControl('items', 'builtin', 'entryLinksEditor', {
    helpText: 'The columns, steps or cards, in the order they appear. Each one is a Media Item: Title is the step or card title, Body is the description, Image is the picture, and Link Label / Link URL become the button on a Content Card. 2 to 8 items. Step numbers and carousel dots are counted from this list.'
  })

  // Register the type on the section wrapper so editors can add it to a page.
  // This list is rebuilt whole each time, so it must name every section type
  // registered so far, in migration order. `mediaItem`, `reviewItem` and
  // `disclosureItem` are repeater items and are deliberately absent — they are
  // added from inside their parent section, never straight onto a page.
  migration.editContentType('section')
    .editField('components')
    .items({
      'type': 'Link',
      'linkType': 'Entry',
      'validations': [{ 'linkContentType': ['textContent', 'textHeaderSubhead', 'mediaTiles', 'textDisclosure', 'trustTeam', 'mediaMulticolumn'] }]
    })
}
