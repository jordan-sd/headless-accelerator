
// Replaces the section wrapper's UIkit-era layout vocabulary with the editorial
// one the Phase 2 renderer reads (netlify/lib/sections/wrapper.js).
//
// 23_section.js is not edited: it has already been applied to live environments
// and the applied record is keyed by filename, so changing it would either be a
// no-op there or re-run it. New fields are added here instead, and the old ones
// are omitted rather than deleted — omitting hides them from editors and from
// the API immediately, and is reversible. A later migration can delete them once
// nothing depends on them.

module.exports = function (migration) {
  const section = migration.editContentType('section')

  // Surface, spacing and width read as choices an editor makes about a band of
  // the page. They deliberately name no CSS: 'Light Grey', not 'muted'; 'Large',
  // not '80px'. The renderer maps them to classes.
  section.createField('surface').name('Surface').type('Symbol').required(false).validations([
    { 'in': ['White', 'Light Grey', 'Brand Tint', 'Dark'] }
  ]).defaultValue({ 'en-US': 'White' })

  // The four values Figma actually uses across the section library, plus None
  // for sections that butt up against their neighbour.
  section.createField('spacing').name('Vertical Spacing').type('Symbol').required(false).validations([
    { 'in': ['None', 'Small', 'Medium', 'Large', 'XLarge'] }
  ]).defaultValue({ 'en-US': 'Medium' })

  section.createField('width').name('Width').type('Symbol').required(false).validations([
    { 'in': ['Contained', 'Full Bleed'] }
  ]).defaultValue({ 'en-US': 'Contained' })

  section.changeFieldControl('surface', 'builtin', 'dropdown', {
    helpText: 'Background colour for this band of the page.'
  })
  section.changeFieldControl('spacing', 'builtin', 'dropdown', {
    helpText: 'Space above and below the content. Small 40px, Medium 60px, Large 80px, XLarge 100px.'
  })
  section.changeFieldControl('width', 'builtin', 'dropdown', {
    helpText: 'Contained holds content to 960px. Full Bleed spans the viewport.'
  })

  // Superseded. `style` and `size` were UIkit's section vocabulary, and the two
  // booleans encoded layout the three fields above now express directly.
  section.editField('style').omitted(true).disabled(true).required(false)
  section.editField('size').omitted(true).disabled(true).required(false)
  section.editField('addContainer').omitted(true).disabled(true)
  section.editField('removeVerticalPadding').omitted(true).disabled(true)
}
