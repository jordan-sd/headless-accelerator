
// Text / Header+Subhead
//
// Figma: Text / Header+Subhead (node 2465:11413). A centred two-run heading
// over a centred subhead. Two plain frames, Large and Small, which differ only
// in the type steps used at each viewport.
//
// Modelled fields are content only. The heading's two faces (Lato 700 on
// --sd-primary-80, then PT Serif 700 filled with --sd-gradient-1), the centring
// and the type steps live in the section's SCSS. Surface colour, vertical
// spacing and width belong to the `section` wrapper, not here.
//
// See docs/text-header-subhead-usage.md and docs/section-authoring.md.

module.exports = function (migration) {
  const textHeaderSubhead = migration.createContentType('textHeaderSubhead')
    .name('Text / Header+Subhead')
    .description('A two-part centred heading over a subhead. Figma: Text / Header+Subhead.')
    .displayField('heading')

  // Run 1 of the heading — the sans-serif opening words. The section is a
  // heading first and foremost, so it is broken without this.
  textHeaderSubhead.createField('heading').name('Heading').type('Symbol').required(true)

  // Run 2 — the serif, gradient-filled closing words. Optional: a single-run
  // heading still renders correctly, it just loses the gradient flourish.
  textHeaderSubhead.createField('headingEmphasis').name('Heading Emphasis').type('Symbol').required(false)

  // The subhead is the other half of the section's name. Long Text rather than
  // Symbol because it can run past a single line, with a cap so this does not
  // quietly become a body-copy section — use Text / Content for that.
  textHeaderSubhead.createField('subhead').name('Subhead').type('Text').required(true).validations([
    {
      'size': { 'max': 300 },
      'message': 'Keep the subhead to a sentence or two — around 300 characters.'
    }
  ])

  // The only axis the design varies. Figma ships these as two plain frames with
  // no component property, so the name is ours; it matches Text / Content.
  textHeaderSubhead.createField('size').name('Size').type('Symbol').required(false).validations([
    { 'in': ['Large', 'Small'] }
  ]).defaultValue({ 'en-US': 'Large' })

  textHeaderSubhead.changeFieldControl('heading', 'builtin', 'singleLine', {
    helpText: 'The opening words of the heading. Renders in the sans-serif face.'
  })
  textHeaderSubhead.changeFieldControl('headingEmphasis', 'builtin', 'singleLine', {
    helpText: 'Optional. The closing words of the heading, continuing the same sentence. Renders in the serif face with the brand gradient.'
  })
  textHeaderSubhead.changeFieldControl('subhead', 'builtin', 'multipleLine', {
    helpText: 'The supporting line below the heading. Plain text — no links or formatting.'
  })
  textHeaderSubhead.changeFieldControl('size', 'builtin', 'dropdown', {
    helpText: 'Large uses the biggest heading step. Small is for a section heading inside a denser page. Matches the Figma frames.'
  })

  // Register the type on the section wrapper so editors can add it to a page.
  // This list is rebuilt whole each time, so it must name every section type
  // registered so far — 29_textContent.js added `textContent`.
  migration.editContentType('section')
    .editField('components')
    .items({
      'type': 'Link',
      'linkType': 'Entry',
      'validations': [{ 'linkContentType': ['textContent', 'textHeaderSubhead'] }]
    })
}
