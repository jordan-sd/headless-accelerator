
// Text / Disclosure
//
// Figma: Text / Tabs (node 2468:11557) and Text / Accordion (node 3343:4623).
// Two SECTION wrappers, four plain FRAMEs, no COMPONENT and no variant
// properties anywhere — so every name below is ours, not Figma's.
//
// One content type, not two
// -------------------------
// Both frames are the same primitive: an ordered list of items, exactly one
// open, a chevron marking which. The item shape is byte-for-byte identical
// (label left, `flex: 1`, 16px gap, 20x20 chevron on --sd-neutral-100) and both
// bodies are paragraph/large. What differs between the two is layout, surface
// and chrome:
//
//   Accordion  --sd-primary-10 surface, 1px --sd-neutral-40 rules above every
//              item plus a closing rule, body opens inline under its own
//              question on every viewport, body copy --sd-neutral-70.
//   Tabs       --sd-neutral-10 surface, no rules; desktop detaches the body
//              into one shared panel under a horizontal underline tab bar,
//              mobile collapses to filled --sd-neutral-30 cards and becomes an
//              accordion again. Labels are list/large @700, body
//              --sd-neutral-100.
//
// Every one of those is a value in the section's SCSS keyed off a single
// modifier. Content and structure do not move, so this is one type with one
// enum, not two types and not six.
//
// Fields, and what is deliberately absent
// ---------------------------------------
// `presentation` is the whole reason the type exists, so it is required with a
// default rather than optional: an editor must land on a real, drawn layout,
// and "empty" is not one of them.
//
// `title` is optional because the two designs genuinely disagree — the
// accordion frame carries an "FAQ" heading (title/xl desktop, title/large
// mobile, --sd-primary-80, centred) and both tabs frames have no heading at all.
//
// `items` links the shared `disclosureItem` type (migration 33). It is not a
// list of inline objects and it is not a new item type: the space is on the
// free plan with a hard 25 content type limit, and one item type is shared by
// every section that shows a disclosure.
//
// Not modelled, on purpose:
//
//   which item starts open — item 1 is the open one in all four frames and no
//     "all closed" state is drawn, so the renderer opens the first item. It is
//     a rendering decision, which is why 33_disclosureItem.js has no per-item
//     open flag either. Reorder the items to change which one opens.
//   multi-open — no frame draws two panels open. Single-open until a design
//     says otherwise.
//   the chevron, the rules, the tab bar and its 6px indicator, the mobile card
//     fill and radius, the surfaces, the type steps and the 1080px switch from
//     tab bar to stacked cards — all design, all SCSS.
//   surface, vertical rhythm and content width of the band around the section
//     belong to the `section` wrapper, not here.
//
// See docs/text-disclosure-usage.md and docs/section-authoring.md.

module.exports = function (migration) {
  const textDisclosure = migration.createContentType('textDisclosure')
    .name('Text / Disclosure')
    .description('A set of collapsible items, rendered as an accordion or as tabs. Figma: Text / Accordion, Text / Tabs.')
    .displayField('title')

  // Required with a default, not optional. This field selects between two
  // fully drawn layouts; there is no third "unset" layout for the renderer to
  // fall back to, so leaving it empty would be an editorial state the design
  // does not have. Accordion is the default because it is the presentation
  // both viewports share — the tabs frame only differs from it above 1080px.
  //
  // Editorial language: what the editor sees on the page. Not `row`/`stack`,
  // not the SCSS modifier names.
  textDisclosure.createField('presentation').name('Presentation').type('Symbol').required(true).validations([
    {
      'in': ['Accordion', 'Tabs'],
      'message': 'Choose Accordion or Tabs.'
    }
  ]).defaultValue({ 'en-US': 'Accordion' })

  // Optional because the designs disagree: the accordion frame has "FAQ" above
  // the list, both tabs frames have nothing. Symbol rather than Text — it is a
  // short centred heading, one line at title/xl.
  textDisclosure.createField('title').name('Title').type('Symbol').required(false)

  // The repeater. Links the shared `disclosureItem` type from migration 33 —
  // never a locally defined item type.
  //
  // Required: a disclosure section with no items renders an empty band.
  //
  // Minimum two. One tab is not a tab set, and a single-item accordion is a
  // paragraph with a control in front of it — use Text / Content for that.
  //
  // Maximum eight is a real constraint from the design, not caution: the
  // desktop tab bar is a single 960px row with no wrap or overflow drawn, and
  // the widest labels in the frame measure 125px each. Past eight the bar has
  // nowhere to go. The cap applies to the accordion too so that switching
  // Presentation on an existing entry cannot break the layout.
  textDisclosure.createField('items').name('Items').type('Array').required(true).items({
    'type': 'Link',
    'linkType': 'Entry',
    'validations': [
      {
        'linkContentType': ['disclosureItem'],
        'message': 'Only Disclosure Items belong in this list.'
      }
    ]
  }).validations([
    {
      'size': { 'min': 2, 'max': 8 },
      'message': 'Between 2 and 8 items. One item is not a set, and more than 8 overflows the desktop tab bar.'
    }
  ])

  textDisclosure.changeFieldControl('presentation', 'builtin', 'dropdown', {
    helpText: 'Accordion stacks the items with a rule between each and opens the body under its own line. Tabs shows the labels as a row across the top on desktop with one shared panel below, and falls back to stacked cards on mobile. Tabs needs short labels.'
  })
  textDisclosure.changeFieldControl('title', 'builtin', 'singleLine', {
    helpText: 'Optional heading above the set, centred — "FAQ", for example. The Figma tab set has no heading, so leave it empty when Presentation is Tabs. This is also the entry name in the Contentful entry list, so give a tab set a title if you want to find it again.'
  })
  textDisclosure.changeFieldControl('items', 'builtin', 'entryLinksEditor', {
    helpText: 'The items, in the order they appear. The first one is the one that starts open — reorder the list to change that. 2 to 8 items.'
  })

  // Register the type on the section wrapper so editors can add it to a page.
  // This list is rebuilt whole each time, so it must name every section type
  // registered so far, in migration order. `disclosureItem`, `mediaItem` and
  // `reviewItem` are repeater items and are deliberately absent — they are
  // added from their parent section, never straight onto a page.
  migration.editContentType('section')
    .editField('components')
    .items({
      'type': 'Link',
      'linkType': 'Entry',
      'validations': [{ 'linkContentType': ['textContent', 'textHeaderSubhead', 'mediaTiles', 'textDisclosure'] }]
    })
}
