// Promotion / CTA Banner
//
// Figma: Promotion / CTA Banner (node 4239:3567). A rounded promotional band
// inset in the page, holding a short run of copy and one button.
//
// Four FRAMEs, two treatments, no Figma axis
// ------------------------------------------
// The section is not a COMPONENT_SET. It holds four independent FRAMEs —
// CTA Banner-Simple drawn at 1440 (4239:3494) and at 390 (4239:3534), and
// CTA Banner-Multi Text drawn at 1440 (4239:3495) and at 390 (4239:3517) — so
// there are no variantProperties to mirror and the enum values below are ours,
// in editorial language.
//
// The desktop/mobile pair is NOT a field. Every difference between the two
// drawings of a treatment is responsive: column to row, centred to left-aligned
// copy, the full-width button becoming a hug-width one, the 12px radius becoming
// a pill on Simple, and the padding steps. All of it lives in
// src/scss/sections/_promotion-cta-banner.scss and switches once at
// type.$desktop-query (min-width: 1081px).
//
// One content type, one treatment enum
// ------------------------------------
// Simple is one line of copy plus a button on a Primary/80 pill. Multi Text is a
// small title, a large gradient offer line and a footnote plus a button on a
// Primary/90 rounded panel. Same job — a promotional band with one call to
// action — so one type with one axis, `Treatment`, and the values are what an
// editor recognises (`Simple`, `Multi Text`), not frame names or CSS.
//
// Why the Multi Text copy runs are three fields and not a repeater
// ---------------------------------------------------------------
// Multi Text carries three short, non-interchangeable runs: a kicker title, the
// offer line, and a legal footnote. They are not a list — they have fixed roles,
// fixed order and are drawn exactly once each — so a `ctaBannerLine` content type
// would be a slot spent on three optional strings. The space is on the free plan
// with a hard 25-content-type limit and almost nothing spare, and AGENTS.md's
// budget rule only promotes a repeater when the item has more than about three
// fields or needs reuse across entries. This fails both. Three discrete optional
// fields it is.
//
// One `message` field, two dressings
// ----------------------------------
// Both treatments open with the banner's lead line of copy, so both read it from
// `message`. Simple draws it as the whole of the banner's text at list/medium
// weight 400; Multi Text draws it as the small bold title above the offer line at
// list/large weight 700. Two fields for the same editorial job would mean copy
// silently disappearing when an editor switches treatment. It is deliberately
// not called "heading": in Multi Text the largest text on the banner is the
// offer line, not this.
//
// The CTA is required, both halves of it
// --------------------------------------
// A CTA banner with no call to action is a broken CTA banner — both frames draw
// the button, and there is no undrawn state without it — so `ctaLabel` and
// `ctaUrl` are both required(true). That is also how "a label with no url is not
// a link, and a url with no label has no accessible name" gets enforced rather
// than documented: Contentful will not let an editor publish one without the
// other. Two plain Symbols following 31_mediaItem.js and 39_mediaContentMedia.js,
// not a linked "button" entry — a content type slot for two strings is not
// available, and there is nothing for an entry to carry here because every button
// dressing is fixed by the treatment.
//
// The renderer owes this model an <a>
// ----------------------------------
// The button navigates, so it is an `<a href>`, never a `<button>`, per
// docs/foundation-usage.md. Size and colour modifiers are both required on
// .sd-button, and both are decided by the treatment, not by an editor:
//   Simple     sd-button sd-button--medium sd-button--orange sd-button--icon-left
//   Multi Text sd-button sd-button--medium sd-button--white
// plus sd-button--narrow at desktop only (mobile stretches to width: 100%, which
// the section owns — _buttons.scss publishes no full-width modifier).
//
// The 24px Support/phone icon in the Simple slot is drawn by the renderer when
// `ctaUrl` is a tel: link, and omitted otherwise, so "Take the quiz" does not get
// a phone icon. It is not an editor-chosen icon and there is no icon field.
//
// Not modelled, on purpose:
//   * The banner fill. Simple is --sd-primary-80, Multi Text is --sd-primary-90,
//     and each is bound to its treatment, so the SCSS keys off the treatment
//     class. Note this is NOT the same thing as the section wrapper's Surface:
//     the wrapper paints the full-bleed band behind the banner (Figma paints it
//     --sd-neutral-10, i.e. Surface = White) and cannot paint the inset rounded
//     panel. See docs/promotion-cta-banner-usage.md.
//   * The button's colour, size, width, radius and control height, and every
//     hover/active/disabled fill. Published on the Button set (801:1691) and
//     already implemented in _buttons.scss.
//   * The Gradient/6 text fill on the Multi Text offer line. An editor writes the
//     words; the gradient is a design decision.
//   * Type steps, the 20px gap, the 4px content gap, the paddings and the two
//     radii. Foundation and section SCSS.
//   * Interactive states on the banner itself. None are drawn — the banner
//     surface is not a link and has no hover, focus or pressed treatment.
//   * Vertical rhythm and the surface of the band around the banner. Those belong
//     to the parent `section` entry (Spacing = Small is Figma's 40px).
//
// See docs/promotion-cta-banner-usage.md and docs/section-authoring.md.

module.exports = function (migration) {
  const promotionCtaBanner = migration.createContentType('promotionCtaBanner')
    .name('Promotion / CTA Banner')
    .description('A rounded promotional band with one button: either a single line of copy, or a title, a large offer line and a footnote. Figma: Promotion / CTA Banner.')
    .displayField('message')

  // The one axis the design varies. Required with a default: both treatments are
  // fully drawn and there is no undrawn fallback, so an empty value would be an
  // editorial state the design does not have. Simple is the default — the first
  // frame in the Figma section and the one that needs the least copy.
  promotionCtaBanner.createField('treatment').name('Treatment').type('Symbol').required(true).validations([
    {
      'in': ['Simple', 'Multi Text'],
      'message': 'Simple is one line of copy plus a button. Multi Text adds the large offer line and a footnote.'
    }
  ]).defaultValue({ 'en-US': 'Simple' })

  // The banner's lead line of copy, read by both treatments — see the header for
  // why it is one field and why it is not called "heading". Required: a banner
  // with no words is broken in either treatment. Also the display field, so it is
  // what an editor sees in the entry list and in the Section's reference picker.
  //
  // Symbol, not Text: it is one line that may wrap to two, never a paragraph, and
  // Symbol's single-line editor says so. Not Rich Text — nothing in this band
  // styles a list, a heading or a quote, and the only link here is the button.
  promotionCtaBanner.createField('message').name('Message').type('Symbol').required(true).validations([
    {
      'size': { 'max': 200 },
      'message': 'One sentence — this is a banner, not a paragraph. Around 200 characters.'
    }
  ])

  // Multi Text's large gradient offer line: "15% OFF site wide + $25 credit".
  // Optional because Simple does not draw it at all. Kept short: it is set at
  // title/large (40/46 desktop) across roughly half the banner, so a sentence
  // here wraps into the button.
  promotionCtaBanner.createField('highlight').name('Highlight').type('Symbol').required(false).validations([
    {
      'size': { 'max': 60 },
      'message': 'A few words — it is set very large. "15% OFF site wide + $25 credit".'
    }
  ])

  // Multi Text's small print under the offer line: "*Exclusions apply".
  // Optional, and ignored by Simple.
  promotionCtaBanner.createField('footnote').name('Footnote').type('Symbol').required(false).validations([
    {
      'size': { 'max': 120 },
      'message': 'One short line of small print, e.g. "*Exclusions apply".'
    }
  ])

  // The button. Required together — see the header.
  promotionCtaBanner.createField('ctaLabel').name('CTA Label').type('Symbol').required(true).validations([
    {
      'size': { 'max': 40 },
      'message': 'A few words at most — "Sign Up and Save", or the phone number itself.'
    }
  ])

  promotionCtaBanner.createField('ctaUrl').name('CTA URL').type('Symbol').required(true).validations([
    {
      'regexp': { 'pattern': '^(https?:\\/\\/|\\/|mailto:|tel:)', 'flags': null },
      'message': 'Use a site path starting with / , a full https:// address, or a mailto: / tel: link.'
    }
  ])

  promotionCtaBanner.changeFieldControl('treatment', 'builtin', 'dropdown', {
    helpText: 'Simple: one line of copy and a button on a rounded pill. Multi Text: the message becomes a small title above a large offer line, with a footnote under it. Both use the same Message and the same button fields.'
  })
  promotionCtaBanner.changeFieldControl('message', 'builtin', 'singleLine', {
    helpText: 'The banner copy. In Simple this is the whole message ("Not sure if snoring could mean sleep apnea?"). In Multi Text it is the small title above the offer line ("Limited-time sleep savings"). Shown in the entry list, so make it recognisable.'
  })
  promotionCtaBanner.changeFieldControl('highlight', 'builtin', 'singleLine', {
    helpText: 'Multi Text only. The large offer line, e.g. "15% OFF site wide + $25 credit". Ignored by the Simple treatment.'
  })
  promotionCtaBanner.changeFieldControl('footnote', 'builtin', 'singleLine', {
    helpText: 'Multi Text only. Small print under the offer line, e.g. "*Exclusions apply". Ignored by the Simple treatment.'
  })
  promotionCtaBanner.changeFieldControl('ctaLabel', 'builtin', 'singleLine', {
    helpText: 'The button text. Required — a banner with no call to action is not a CTA banner.'
  })
  promotionCtaBanner.changeFieldControl('ctaUrl', 'builtin', 'singleLine', {
    helpText: 'Where the button goes. Internal paths start with / (for example /sleep-quiz). A tel: link also gives the Simple button its phone icon.'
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
      'validations': [{ 'linkContentType': ['textContent', 'textHeaderSubhead', 'mediaTiles', 'textDisclosure', 'trustTeam', 'mediaMulticolumn', 'mediaContentMedia', 'mediaVideo', 'textList', 'textComparison', 'promotionCtaBanner'] }]
    })
}
