
// Media Item — a shared repeater item, NOT a page section.
//
// This type is never dropped onto a page. It exists only to be linked FROM a
// section's array field, so it is deliberately absent from the `linkContentType`
// list on the section wrapper's `components` field (23_section.js / 27+). If an
// editor can add one directly to a page, something registered it wrongly.
//
// Why one type for three sections
// -------------------------------
// The space is on the free plan: 25 content types, hard limit. A per-section
// item type (mediaMulticolumnItem, trustTeamMember, mediaTileItem, ...) would
// spend eight slots on eight near-identical shapes. Three shared item types
// cover the whole Figma library instead, and `mediaItem` is budgeted for exactly
// one slot. Resist splitting it; if a future section needs a genuinely different
// shape, that is a conversation about the budget, not a quiet fourth type.
//
// The three consumers, and what each field carries for them:
//
//   Media / Multicolumn (Figma 2215:4089, variant Multicolumn-Number)
//     "Step Content Container" — step image, step title, step description.
//     title = "Describe your sleep issue"
//     body  = "Once you schedule your consult, you'll fill ..."
//     image = the step illustration
//
//   Trust / Team (Figma 2297:986, variant Team-Horizontal Scroll)
//     "Profile Card" — headshot, name, role.
//     title = "Tamra Y."
//     body  = "Reg. Polysomnographic Technologist"
//     image = the headshot
//
//   Media / Tiles (Figma 3312:1912, variant Tiles-Image Left)
//     Icon plus a short text run, optionally clickable.
//     title = the text run
//     image = the icon
//     linkLabel / linkUrl = the tile's destination
//
// The step number is NOT a field
// ------------------------------
// Multicolumn-Number draws a "1", "2", "3" badge on each step. That number is
// positional: the renderer derives it from the item's index in the parent
// section's array. Modelling it as a field would let an editor reorder the items
// and leave the numbers stale, or type 1, 2, 2 — a class of bug with no upside.
// Reorder the array and the numbers follow. Sections that are not numbered
// simply do not render the badge.
//
// Everything visual — badge shape, image crop and radius, card width, the
// horizontal scroll on Team, the icon/text row on Tiles — is decided by the
// consuming section's SCSS from the item's position and the section's own
// variant fields. There are no presentation fields here, and adding one would
// mean three sections paying for a switch only one of them reads.
//
// See docs/media-item-usage.md and docs/section-authoring.md.

module.exports = function (migration) {
  const mediaItem = migration.createContentType('mediaItem')
    .name('Media Item')
    .description('A shared repeater item: title, optional supporting text, optional image and link. Linked from Media / Multicolumn, Trust / Team and Media / Tiles. Not a page section — add it to a section, never to a page.')
    .displayField('title')

  // The one thing every consumer shows. A step with no title, a profile card
  // with no name and a tile with no label are all broken, so this is required.
  // It is also the display field, so it is what an editor sees in the entry list
  // and in the parent section's reference picker.
  mediaItem.createField('title').name('Title').type('Symbol').required(true).validations([
    {
      'size': { 'max': 120 },
      'message': 'Keep this short — it is a step title, a name or a tile label, not a sentence of body copy.'
    }
  ])

  // Long Text, not Symbol and not Rich Text.
  //
  // Not Symbol: Multicolumn's step description is a full sentence that wraps
  // ("Once you schedule your consult, you'll fill ..."), and Symbol's 256-char
  // ceiling plus its single-line editor fight that.
  //
  // Not Rich Text: the other end of the same field is Team's one-line role,
  // "Reg. Polysomnographic Technologist". Rich Text would offer an editor
  // headings, lists and quotes inside a profile card that has styles for none of
  // them, and would make a role line a document. Long Text serves both ends
  // honestly: plain prose that may wrap.
  //
  // Optional because Tiles items are usually a label and an icon with nothing
  // underneath.
  mediaItem.createField('body').name('Body').type('Text').required(false).validations([
    {
      'size': { 'max': 400 },
      'message': 'Around 400 characters. This is a supporting line or a short paragraph — if you need more, the item is doing too much.'
    }
  ])

  // The step illustration, the headshot, or the tile icon, depending on which
  // section holds the item. Optional: Tiles ships text-only items, and a step
  // renders fine without art. Images only — an editor picking a PDF here would
  // produce a broken card rather than a broken upload.
  mediaItem.createField('image').name('Image').type('Link').linkType('Asset').required(false).validations([
    {
      'linkMimetypeGroup': ['image'],
      'message': 'Images only — JPG, PNG, SVG or WebP.'
    }
  ])

  // Tiles and Multicolumn items can be clickable. Two plain fields rather than a
  // linked "button" entry: a fourth content type for two strings is not
  // affordable at 25 types, and neither section styles the destination as a
  // button anyway — the whole item is the hit area.
  mediaItem.createField('linkLabel').name('Link Label').type('Symbol').required(false).validations([
    {
      'size': { 'max': 60 },
      'message': 'A few words at most — "Learn more", "Book a consult".'
    }
  ])

  mediaItem.createField('linkUrl').name('Link URL').type('Symbol').required(false).validations([
    {
      'regexp': { 'pattern': '^(https?:\\/\\/|\\/|mailto:|tel:)', 'flags': null },
      'message': 'Use a site path starting with / , a full https:// address, or a mailto: / tel: link.'
    }
  ])

  mediaItem.changeFieldControl('title', 'builtin', 'singleLine', {
    helpText: 'The step title, the person\'s name, or the tile label. Shown in the entry list, so make it recognisable.'
  })
  mediaItem.changeFieldControl('body', 'builtin', 'multipleLine', {
    helpText: 'Optional supporting text: the step description, or the person\'s role. Plain text — no links or formatting.'
  })
  mediaItem.changeFieldControl('image', 'builtin', 'assetLinkEditor', {
    helpText: 'Optional. The step image, headshot or icon. Write the alt text in the asset\'s Description field.'
  })
  mediaItem.changeFieldControl('linkLabel', 'builtin', 'singleLine', {
    helpText: 'Optional. Only fill this in with a Link URL — a label on its own does not render.'
  })
  mediaItem.changeFieldControl('linkUrl', 'builtin', 'singleLine', {
    helpText: 'Optional. Where the item goes when clicked. Internal paths start with / (for example /sleep-study).'
  })

  // Deliberately NOT registered on the section wrapper's `components` field.
  // mediaItem is linked from sections, not placed on pages. See the header.
}
