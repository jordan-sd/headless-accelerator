
// Trust / Team
//
// Figma: Trust / Team (node 2297:986). A section that introduces the people
// behind the service: an optional two-run heading and subtitle, then a set of
// profile cards.
//
// Ten sibling FRAMEs, five layouts x two viewports. There is no COMPONENT_SET,
// `componentPropertyDefinitions` is null and every child returns null for
// `variantProperties`, so none of this is a Figma variant axis we can mirror —
// the names below are ours.
//
// One enum, five values
// ---------------------
// Horizontal Scroll, Stacked Simple, Two Column, Stacked Cards and Three Column
// are five drawings of one thing: a heading over a list of people. The content
// an editor supplies is identical in all five; what changes is how the renderer
// arranges it. So it is one `layout` field with five editorial values — not five
// content types (the space is on the free plan, 25 types hard limit) and not
// five booleans, which would let an editor pick two layouts at once.
//
// The desktop/mobile pair inside each layout is NOT a second field. Nothing in
// Figma publishes a breakpoint; the SCSS owns the switch.
//
// The people are `mediaItem` entries
// ----------------------------------
// 31_mediaItem.js already names Trust / Team as one of its three consumers and
// documents the mapping: title = "Tamra Y." (the name), body = "Reg.
// Polysomnographic Technologist" (the role), image = the headshot. That mapping
// is confirmed against every layout here — all five draw exactly a headshot, a
// name and a role line per card. Do not create a trustTeamMember type; the item
// type is shared on purpose and there is no slot for another.
//
// KNOWN GAP, flag this before build: three layouts (Stacked Simple, Two Column,
// Three Column) also draw a multi-line bio under the role, and Stacked Cards
// draws five "Label: value" meta pairs plus a pull quote. `mediaItem` has one
// text field, `body`, and it is spent on the role. There is nowhere to put the
// bio, the meta pairs or the quote without either a second text field on
// `mediaItem` (which its other two consumers would pay for) or a new item type
// (no slot). Those layouts render name + role + headshot until that is resolved;
// it is a content-model budget decision, not something to paper over here.
// Stacked Cards' "View Full Profile" and Two Column's / Three Column's
// "Read more" destination are the item's existing linkLabel / linkUrl.
//
// Not modelled, on purpose:
//   * Pagination dots (Horizontal Scroll mobile). Generated from the item count
//     by the renderer — an editor never types a dot count, and a field for it
//     would go stale the moment a card is added.
//   * Prev / next carousel buttons, and the Read more / Read less expand
//     control on Three Column and Two Column. Behaviour, not content.
//   * The Tag on Three Column cards, the meta divider rules, avatar shadow
//     depths, the 20px card radius, the 50% avatar radius.
//   * The gradient on the closing heading run (--sd-gradient-1 clipped to the
//     PT Serif text), every type step, every colour and every gap. Design lives
//     in SCSS; an editor gets words, not a font size picker.
//   * Which card starts expanded. Card 2 is drawn expanded in the Figma frame
//     purely to show the state. All cards start collapsed.
//   * Surface, vertical rhythm and content width of the band around the
//     section — those belong to the `section` wrapper.
//
// See docs/trust-team-usage.md and docs/section-authoring.md.

module.exports = function (migration) {
  const trustTeam = migration.createContentType('trustTeam')
    .name('Trust / Team')
    .description('An introduction to the team: an optional two-part heading and subtitle over a set of profile cards, in one of five layouts. Figma: Trust / Team.')
    .displayField('heading')

  // The one axis the design varies, and the reason this type exists.
  //
  // Required with a default rather than optional: all five values are fully
  // drawn layouts and there is no sixth "unset" drawing for the renderer to fall
  // back to, so an empty value would be an editorial state the design does not
  // have. Horizontal Scroll is the default because it is the first frame in the
  // Figma section and the one 31_mediaItem.js was modelled against.
  //
  // Editorial language — what an editor sees on the page. Not `row-reverse`,
  // not `overflow-x: auto`, not the SCSS modifier names.
  trustTeam.createField('layout').name('Layout').type('Symbol').required(true).validations([
    {
      'in': [
        'Horizontal Scroll',
        'Stacked Simple',
        'Two Column',
        'Stacked Cards',
        'Three Column'
      ],
      'message': 'Choose one of the five drawn layouts.'
    }
  ]).defaultValue({ 'en-US': 'Horizontal Scroll' })

  // Drawn above the heading but switched off in the frames that carry it
  // (2297:990 and 2297:1125 are hidden "How it works" text). The gaps for it
  // exist, so it is an optional slot rather than a field we leave out: fill it
  // and the line renders, leave it empty and the header closes up.
  trustTeam.createField('eyebrow').name('Eyebrow').type('Symbol').required(false).validations([
    {
      'size': { 'max': 60 },
      'message': 'A few words — "How it works", "Our team".'
    }
  ])

  // Run 1 of the heading: the sans-serif opening words, "Hands-on care,".
  // Same shape as 30_textHeaderSubhead.js and 34_mediaTiles.js.
  //
  // Optional, not required, because the design genuinely disagrees with itself:
  // Two Column draws no section header at all in either viewport. Requiring a
  // heading would force an editor to write copy that layout never renders.
  // It is still the display field, so an entry without one shows as Untitled in
  // the entry list — fill it in unless you are building a Two Column.
  trustTeam.createField('heading').name('Heading').type('Symbol').required(false)

  // Run 2: the serif, gradient-filled closing words, "not AI". Optional — a
  // single-run heading renders fine, it just loses the flourish.
  trustTeam.createField('headingEmphasis').name('Heading Emphasis').type('Symbol').required(false)

  // The subtitle under the heading. Long Text rather than Rich Text: it is one
  // centred sentence in every frame that has it, and Rich Text would offer
  // headings, lists and quotes that this section styles none of.
  //
  // Optional — Stacked Cards and Two Column draw no subtitle.
  trustTeam.createField('subhead').name('Subhead').type('Text').required(false).validations([
    {
      'size': { 'max': 300 },
      'message': 'Keep the subhead to a sentence or two — around 300 characters.'
    }
  ])

  // Horizontal Scroll desktop draws a line above the prev/next arrows: "Meet the
  // rest of our Clinical Care Team". That is editorial copy, so it is a field
  // rather than a string baked into the renderer. Optional, and ignored by the
  // other four layouts, which draw nothing there.
  trustTeam.createField('carouselLabel').name('Carousel Label').type('Symbol').required(false).validations([
    {
      'size': { 'max': 80 },
      'message': 'One short line — it sits on a single row beside the arrows.'
    }
  ])

  // The people, in the order they should read. Links the shared `mediaItem`
  // type from migration 31: title = the name, body = the role, image = the
  // headshot, linkLabel / linkUrl = the profile destination.
  //
  // Required: a Team section with no people is an empty band.
  //
  // Minimum two — Two Column is exactly two across, and one profile is a bio
  // block, not a team. Maximum twelve is a carousel-scale ceiling: Horizontal
  // Scroll can take a long list, but past a dozen the mobile dot pagination
  // stops being usable and the grid layouts run several rows deep.
  trustTeam.createField('members').name('Team Members').type('Array').required(true).items({
    'type': 'Link',
    'linkType': 'Entry',
    'validations': [
      {
        'linkContentType': ['mediaItem'],
        'message': 'Team members are Media Item entries.'
      }
    ]
  }).validations([
    {
      'size': { 'min': 2, 'max': 12 },
      'message': 'Between 2 and 12 people. Two Column shows exactly two; Three Column reads best in threes.'
    }
  ])

  trustTeam.changeFieldControl('layout', 'builtin', 'dropdown', {
    helpText: 'How the profile cards are arranged. Horizontal Scroll is a carousel of round headshots. Stacked Simple is full-width rows. Two Column is two large profiles side by side. Stacked Cards is elevated cards with a photo on the left. Three Column is three profiles across. All five stack on mobile automatically.'
  })
  trustTeam.changeFieldControl('eyebrow', 'builtin', 'singleLine', {
    helpText: 'Optional. A short label above the heading, e.g. "How it works". The Figma frames hide it, so leave it empty to match them.'
  })
  trustTeam.changeFieldControl('heading', 'builtin', 'singleLine', {
    helpText: 'The opening words of the heading, in the sans-serif face — "Hands-on care,". Leave empty only for Two Column, which draws no heading. This is also the entry name in the Contentful entry list.'
  })
  trustTeam.changeFieldControl('headingEmphasis', 'builtin', 'singleLine', {
    helpText: 'Optional. The closing words of the same heading — "not AI". Renders in the serif face with the brand gradient. Keep it to one or two words.'
  })
  trustTeam.changeFieldControl('subhead', 'builtin', 'multipleLine', {
    helpText: 'Optional. A centred supporting line under the heading. Plain text — no links or formatting.'
  })
  trustTeam.changeFieldControl('carouselLabel', 'builtin', 'singleLine', {
    helpText: 'Optional, and only used by the Horizontal Scroll layout: the line above the prev/next arrows, e.g. "Meet the rest of our Clinical Care Team". Ignored by the other layouts.'
  })
  trustTeam.changeFieldControl('members', 'builtin', 'entryLinksEditor', {
    helpText: 'The people, in the order they appear. Each one is a Media Item: Title is the name ("Tamra Y."), Body is the role ("Reg. Polysomnographic Technologist"), Image is the headshot. 2 to 12 people. The mobile carousel dots are counted from this list — there is nothing to set.'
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
      'validations': [{ 'linkContentType': ['textContent', 'textHeaderSubhead', 'mediaTiles', 'textDisclosure', 'trustTeam'] }]
    })
}
