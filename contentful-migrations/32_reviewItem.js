
// Review Item — a shared repeater item, not a page section.
//
// Figma: the "Review Card > Review Text Container" repeated inside
// Trust / Reviews (node 2293:7051). One entry of this type is one review card:
// a star score, the quote, the reviewer's name and an optional verified-buyer
// badge.
//
// Deliberately NOT registered on `section`.`components`
// ----------------------------------------------------
// Every other Phase 3 migration appends its content type to the section
// wrapper's linkContentType list. This one must not, and its absence there is
// not an oversight. A reviewItem is never dropped onto a page on its own — it
// is linked from Trust / Reviews (and from any later section that needs the
// same card), which owns the heading, the surface and the carousel. Adding it
// to the wrapper would let an editor place a bare quote on a page with no
// section around it.
//
// It is also a budget decision. The space is on the free plan with a hard limit
// of 25 content types; this type is budgeted for exactly one of them, and it is
// shared by every section that shows a review rather than each section growing
// its own copy.
//
// Judgement call 1 — the quote marks belong to the SCSS, not the editor.
// The Figma copy carries typographic quote marks in the string itself
// ("“This is a great machine…”"). Those are decoration, the same way the star
// glyphs are, so the section's SCSS supplies them (generated content on the
// blockquote) and the editor types the review text plain. If the editor pastes
// the curly quotes in as well the card renders doubled marks, so the field's help
// text says not to — but nothing enforces it. An earlier draft used a regexp
// rejecting a leading quote mark; it was removed because it also rejects a review
// that legitimately opens on a quoted phrase, and a blocked save is worse than a
// visible extra character. Straight or curly quotes *inside* the review are
// untouched and render normally.
//
// Judgement call 2 — reviewerStatus is a fixed badge, not free text.
// Inspecting node 2293:7051 to depth 8, every "Reviewer Status Container" in
// the section is the same three things: a `Certifications` icon instance at
// size 24, its vector, and a text node reading "Verified buyer". Across all
// nine review cards in all the frames of the section there is exactly one
// distinct string, and the icon never changes. So this is a badge with one
// state, not a line an editor writes: modelled as a validated single-choice
// Symbol rather than a Symbol the editor types into. Editors cannot invent
// "Verified reviewer" or "Sleep expert" and get an icon that means something
// else, and adding a second badge later is a one-line change here plus an icon
// in the SCSS.
//
// Judgement call 3 — reviewerStatus has no defaultValue, unlike every other
// optional enum in this repo. "Verified buyer" is a factual claim about a real
// person's purchase, and the house rule (default an optional enum to the Figma
// default variant) assumes the variant is a styling choice. It is not one here.
// Defaulting it on would make every review the CMS has ever seen assert a
// verification nobody checked. There is also no Figma default to copy: the
// badge is hardcoded text and an icon in each card, not a component property
// with a default variant. Editors opt in per review.
//
// Everything else about the card — the gold of the stars, the serif of the
// quote, the card's radius, shadow and width, the carousel and its pagination
// dots — is design, and lives in the Trust / Reviews SCSS and renderer.
//
// See docs/review-item-usage.md and docs/section-authoring.md.

module.exports = function (migration) {
  const reviewItem = migration.createContentType('reviewItem')
    .name('Review Item')
    .description('One customer review: star score, quote, reviewer name and optional verified badge. Linked from Trust / Reviews — not a section, do not add it to a page on its own.')
    .displayField('reviewerName')

  // The `Rating` instance in Figma is five `_Star` instances, each with a Fill
  // variant, so the score an editor can express is a whole number of stars from
  // 1 to 5. Integer rather than a Symbol enum so it can be compared and sorted,
  // and so the renderer fills `rating` stars and outlines the remaining ones
  // instead of mapping a string.
  //
  // Optional with a default of 5: Figma only ever draws the 5.0 variant, so
  // that is the design default. Clearing it renders the card with no star row,
  // which is the correct fallback for a quote that never had a score attached.
  reviewItem.createField('rating').name('Rating').type('Integer').required(false).validations([
    {
      'range': { 'min': 1, 'max': 5 },
      'message': 'A rating is a whole number of stars from 1 to 5. Leave it empty to show no stars at all.'
    }
  ]).defaultValue({ 'en-US': 5 })

  // The review body. A card with no quote is not a review, so this is required.
  //
  // Long Text, not Rich Text: a review is one run of plain prose. Nothing in the
  // card's SCSS styles a heading, a list or a link, and a quote an editor could
  // put a bulleted list inside would render unstyled.
  //
  // No validation on the leading character. The SCSS draws the quote marks, so a
  // pasted opening quote does produce two — but that is visible in preview and an
  // editor can delete it, whereas a regexp also rejects a legitimate review that
  // opens on a quoted phrase ("Game changer" is how my wife put it). Blocking a
  // real review to prevent a cosmetic slip is the worse trade. The help text
  // carries the instruction instead.
  reviewItem.createField('quote').name('Quote').type('Text').required(true).validations([
    {
      'size': { 'max': 400 },
      'message': 'Keep the review to around 400 characters so the cards stay the same height. Trim a long review rather than shrinking the type.'
    }
  ])

  // The attribution, and the entry's display title in the Contentful entry list.
  // Figma uses a first name and a surname initial ("Jim R.", "Tom B."), which is
  // both the house style and the safer thing to publish.
  reviewItem.createField('reviewerName').name('Reviewer Name').type('Symbol').required(true).validations([
    {
      'size': { 'max': 60 },
      'message': 'A name, not a sentence — "Jim R." rather than "Jim from Ohio who bought in March".'
    }
  ])

  // The badge below the name. One validated value today, matching the single
  // "Verified buyer" state the Figma section ships. See judgement calls 2 and 3.
  reviewItem.createField('reviewerStatus').name('Reviewer Status').type('Symbol').required(false).validations([
    {
      'in': ['Verified Buyer'],
      'message': 'The only badge the design has an icon for is Verified Buyer. Leave it empty if the purchase has not been verified.'
    }
  ])

  reviewItem.changeFieldControl('rating', 'builtin', 'numberEditor', {
    helpText: 'Stars shown on the card, 1 to 5. Defaults to 5, which is the Figma default. Clear it to show no stars.'
  })
  reviewItem.changeFieldControl('quote', 'builtin', 'multipleLine', {
    helpText: 'The review itself, in the customer’s words. Type it plain, with no quotation marks around it — the design adds those. Plain text only: no bold, links or lists.'
  })
  reviewItem.changeFieldControl('reviewerName', 'builtin', 'singleLine', {
    helpText: 'Who left the review, as it appears on the card — first name and surname initial, e.g. "Jim R.". This is also the entry title in the list, so keep it recognisable.'
  })
  reviewItem.changeFieldControl('reviewerStatus', 'builtin', 'dropdown', {
    helpText: 'Optional. Choose Verified Buyer only when the purchase has actually been verified — it renders a check badge next to the name. Leave empty otherwise.'
  })

  // No edit to `section`.`components` here on purpose — see the header comment.
}
