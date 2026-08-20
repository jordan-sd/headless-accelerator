
// Media / Content+Media
//
// Figma: Media / Content+Media (node 2316:4904). One block of copy beside one
// piece of media. Six plain FRAMEs — three named treatments, each drawn twice
// (1440 and 393) — and no COMPONENT_SET, so there is no Figma variant matrix to
// mirror. Every desktop→mobile difference in the spec (row → column, the image
// moving into the middle of the copy stack, the mobile centring on Media Left,
// the button going full width) is a responsive decision and belongs in
// src/scss/sections/_media-content-media.scss, not in a field.
//
// NOT a repeater
// --------------
// This section holds one image and one copy column. It links no item entries and
// must not gain an item type: the space is on the free plan with a hard 25
// content type limit and roughly one slot left for the entire remaining library.
// The two lists the spec draws — the dot bullets in Media Right and the
// check-marked feature rows in the Stylized card — are list nodes inside the
// `body` rich text, not linked entries. See the `body` comment.
//
// Three variant fields, not one
// -----------------------------
// The three frames are named "Media Right", "Media Left" and "Stylized Text
// Container", which reads like one axis with three values. It is two:
//
//   * Media Right / Media Left is a POSITION. It says which side of the row the
//     image sits on at desktop, and nothing else. Both collapse to the same
//     stacked mobile layout.
//   * Stylized Text Container is a TREATMENT of the copy column — a tinted
//     --sd-primary-20 panel with a radius, a shadow, a gradient rule under the
//     title and check icons instead of dots. It says nothing about which side
//     the image is on; the Figma frame happens to draw it with the image left,
//     the same as the Media Left frame.
//
// Folding the treatment in as a third value on the position field would claim
// the two are alternatives to each other, and would leave an editor unable to
// ask for a stylized card with the image on the right — a combination the SCSS
// supports for nothing, because position and treatment touch different rules.
// It would also make the field's meaning ambiguous: "Stylized Text Container"
// would not answer the question the field asks ("which side is the media on?").
// So: `mediaPosition` with two values, `copyTreatment` with two values, and
// `blockStyle` with two values (below). Three fields, one per axis the design
// actually varies.
//
// blockStyle: the style Figma bakes into the position frames
// ---------------------------------------------------------
// design-parity measured the Media Left frame against the Media Right frame and
// found they differ in far more than which side the image sits on:
//
//                     Media Right       Media Left
//   heading           32/38             48/54 (title/xl)
//   image             480x480 square    360x446 portrait
//   row gap           60                80
//   content width     960               1040
//
// Figma bakes that treatment into the position frames, so as it is drawn, "put
// the image on the left" silently also means "make the heading a rung larger and
// the image upright". This model deliberately separates the two concerns:
// `mediaPosition` is ONLY position, and how prominent the block is is
// `blockStyle`. An editor can alternate sides down a page without every other
// row changing heading size, and can ask for the larger treatment with the image
// on the right — a combination Figma does not draw but which costs the SCSS
// nothing, because position and prominence touch different rules.
//
// `Standard` is the default for appearance-compatibility, not because Figma
// prefers it. The section today renders the Media Right treatment for BOTH
// positions, so `Standard` is what every existing entry already looks like: this
// field appearing changes nothing on any page until an editor opts in.
//
// Content width is NOT part of this field
// ---------------------------------------
// The 1040px vs 960px row in that table is deliberately left out of
// `blockStyle`. Width belongs to the parent `section` wrapper — 27_sectionLayout
// gives it a `width` field where Contained is 960px — and a section cannot widen
// the well it is rendered inside. So a `Feature` block that wants the wider well
// only gets it if the editor changes the Width on the parent Section entry; left
// as it is, `Feature` renders in the 960px well with the larger heading and the
// upright image. This is also stated in docs/media-content-media-usage.md,
// because without it `Feature` at 960px reads as a bug.
//
// Not modelled, on purpose:
//   * The 20px image radius, the 20/12px card radius, both card shadows, the
//     1px white card border and the gradient rule. Design system, SCSS.
//   * The --sd-gradient-1 text fill on the emphasis run and the eyebrow. An
//     editor picks the words, not the fill.
//   * The section background (--sd-secondary-10 on Media Right, --sd-neutral-10
//     on the other two). The surface belongs to the parent Section entry, which
//     is what lets the same section sit on any band.
//   * The mobile text-alignment flip on Media Left, the pixel image sizes at
//     each viewport, and every gap in the spec tables. `blockStyle` picks which
//     of the two treatments applies; the numbers behind each one are SCSS.
//   * The Button's Size / Color / Width / Icon variants. There is one button
//     style in this section; its states live in _buttons.scss.
//
// See docs/media-content-media-usage.md and docs/section-authoring.md.

module.exports = function (migration) {
  const mediaContentMedia = migration.createContentType('mediaContentMedia')
    .name('Media / Content+Media')
    .description('One block of copy beside one image, with an optional call to action. The image can sit left or right, the copy can be plain or in a stylized card, and the block can be Standard or Feature size. Figma: Media / Content+Media.')
    .displayField('heading')

  // "Our Philosophy" on Media Left — PT Serif, gradient filled, above the
  // heading. Optional: the other two frames do not draw it and read fine
  // without it.
  mediaContentMedia.createField('eyebrow').name('Eyebrow').type('Symbol').required(false).validations([
    {
      'size': { 'max': 60 },
      'message': 'A few words — it is a label above the heading, not a sentence.'
    }
  ])

  // The heading. Required: every frame opens with one and the section is broken
  // without it. In the Stylized card treatment this is the card title ("Home
  // Sleep Study"); it is the same content in the same place, one rung smaller.
  mediaContentMedia.createField('heading').name('Heading').type('Symbol').required(true)

  // The closing run of the same sentence, in the serif face with the brand
  // gradient — "better sleep" in "…this is the first step to better sleep".
  // Optional; leave it empty and the heading renders in one face. Same shape and
  // name as 34_mediaTiles.js so the two behave alike for an editor.
  mediaContentMedia.createField('headingEmphasis').name('Heading Emphasis').type('Symbol').required(false)

  // The copy. Rich text because all three frames need more than one block: a
  // lead line plus a bulleted list (Media Right), a paragraph (Media Left), or
  // the feature rows inside the card (Stylized).
  //
  // enabledNodeTypes is exactly what the section SCSS styles, following
  // 29_textContent.js. Lists are in because they are the section's whole
  // right-hand column in two of the three frames — the marker is a dot in the
  // plain treatment and a check circle in the card treatment, chosen by
  // `copyTreatment`, and a bold run at the start of a list item renders as the
  // feature title above its description. Headings are out: the section already
  // has a heading field, and a heading inside the card would compete with the
  // card title. hr is out — the gradient rule under the card title is drawn by
  // the SCSS, not inserted by an editor. blockquote, tables, embeds and images
  // are out: this section has no styles for any of them.
  mediaContentMedia.createField('body').name('Body').type('RichText').required(true).validations([
    {
      'enabledMarks': ['bold', 'italic', 'underline'],
      'message': 'Only bold, italic and underline are styled in this section.'
    },
    {
      'enabledNodeTypes': [
        'ordered-list',
        'unordered-list',
        'hyperlink'
      ],
      'message': 'Only paragraphs, bulleted and numbered lists, and links are allowed here.'
    },
    { 'nodes': {} }
  ])

  // The one piece of media. Required — a content+media section with no media is
  // Text / Content. Images only, so a PDF picked here cannot reach the renderer.
  mediaContentMedia.createField('image').name('Image').type('Link').linkType('Asset').required(true).validations([
    {
      'linkMimetypeGroup': ['image'],
      'message': 'Images only — JPG, PNG, SVG or WebP.'
    }
  ])

  // Which side the image sits on at desktop. Editorial language: the renderer
  // maps these onto the row order and the SCSS owns the rest. Never
  // row-reverse — an editor should not have to know what flex-direction is.
  // Defaults to Media Right, the first frame in the Figma section.
  mediaContentMedia.createField('mediaPosition').name('Media Position').type('Symbol').required(false).validations([
    { 'in': ['Media Left', 'Media Right'] }
  ]).defaultValue({ 'en-US': 'Media Right' })

  // The second axis — see the header. Plain is the Media Right / Media Left
  // frames; Stylized Card is the 2688:2849 treatment, where the copy column
  // becomes a tinted rounded panel with a shadow, a gradient rule under the
  // title and check icons on the list.
  mediaContentMedia.createField('copyTreatment').name('Copy Treatment').type('Symbol').required(false).validations([
    { 'in': ['Plain', 'Stylized Card'] }
  ]).defaultValue({ 'en-US': 'Plain' })

  // The third axis — `blockStyle` — is NOT created here. This migration has
  // already been applied to master, and the applied record in `migrationState` is
  // keyed by filename, so anything added to this file now is silently skipped:
  // the runner will never re-run 39. `48_mediaContentMediaBlockStyle.js` creates
  // the field instead. Same reasoning `27_sectionLayout.js` gives for not editing
  // `23_section.js`.
  //
  // Nothing about the field belongs here, but the axis it represents is described
  // in the header above, because that is the context a reader of this file needs.

  // The "Get Started" button in Media Right. Label + URL as two plain Symbols,
  // matching 31_mediaItem.js — a linked "button" entry would spend a content
  // type slot the space does not have on two strings, and there is one button
  // style here, so there is nothing for an entry to carry. Both optional and
  // both needed together: the button only renders when each has a value.
  mediaContentMedia.createField('ctaLabel').name('CTA Label').type('Symbol').required(false).validations([
    {
      'size': { 'max': 60 },
      'message': 'A few words at most — "Get Started", "Book a consult".'
    }
  ])

  mediaContentMedia.createField('ctaUrl').name('CTA URL').type('Symbol').required(false).validations([
    {
      'regexp': { 'pattern': '^(https?:\\/\\/|\\/|mailto:|tel:)', 'flags': null },
      'message': 'Use a site path starting with / , a full https:// address, or a mailto: / tel: link.'
    }
  ])

  mediaContentMedia.changeFieldControl('eyebrow', 'builtin', 'singleLine', {
    helpText: 'Optional. A short label above the heading, e.g. "Our Philosophy". Renders in the serif face with the brand gradient.'
  })
  mediaContentMedia.changeFieldControl('heading', 'builtin', 'singleLine', {
    helpText: 'The heading. Shown in the entry list, so make it recognisable. With the Stylized Card treatment this is the card title.'
  })
  mediaContentMedia.changeFieldControl('headingEmphasis', 'builtin', 'singleLine', {
    helpText: 'Optional. The closing words of the same sentence, continuing the heading. Renders in the serif face with the brand gradient.'
  })
  mediaContentMedia.changeFieldControl('body', 'builtin', 'richTextEditor', {
    helpText: 'The copy beside the image. Paragraphs, bulleted or numbered lists, and links. In a bulleted list, bold the first few words of an item to make them the item\'s title with the rest as its description.'
  })
  mediaContentMedia.changeFieldControl('image', 'builtin', 'assetLinkEditor', {
    helpText: 'The image beside the copy. It is cropped to fill and rounded, so keep anything important away from the edges. Write the alt text in the asset\'s Description field.'
  })
  mediaContentMedia.changeFieldControl('mediaPosition', 'builtin', 'radio', {
    helpText: 'Which side the image sits on at desktop width. On mobile the image always sits between the heading and the copy.'
  })
  mediaContentMedia.changeFieldControl('copyTreatment', 'builtin', 'dropdown', {
    helpText: 'Plain sets the copy directly on the section background. Stylized Card puts it in a tinted rounded panel with a gradient rule under the title and check icons on lists. Works with either media position.'
  })
  mediaContentMedia.changeFieldControl('ctaLabel', 'builtin', 'singleLine', {
    helpText: 'Optional. The button text. Only fill this in with a CTA URL — a label on its own does not render.'
  })
  mediaContentMedia.changeFieldControl('ctaUrl', 'builtin', 'singleLine', {
    helpText: 'Optional. Where the button goes. Internal paths start with / (for example /sleep-study).'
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
      'validations': [{ 'linkContentType': ['textContent', 'textHeaderSubhead', 'mediaTiles', 'textDisclosure', 'trustTeam', 'mediaMulticolumn', 'mediaContentMedia'] }]
    })
}
