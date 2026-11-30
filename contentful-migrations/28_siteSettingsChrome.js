
// Re-models the header and footer settings against Figma's Global / Header and
// Global / Footer, replacing the UIkit navbar options that 25 and 26 created.
//
// The old fields are omitted rather than deleted, for the reasons in
// 27_sectionLayout.js. Everything they controlled — dropdown animation timings,
// dropbar behaviour, container width, five logo/nav permutations — described
// UIkit's navbar component and has no counterpart in the Figma design.

module.exports = function (migration) {
  const settings = migration.editContentType('siteSettings')

  // -- Header

  // Figma publishes three header variants. Simple+Cart is omitted here because
  // the cart needs Commerce Tools, which is not integrated — see
  // netlify/lib/chrome/header.js.
  settings.createField('headerVariant').name('Header Variant').type('Symbol').required(false).validations([
    { 'in': ['Navigation', 'Simple'] }
  ]).defaultValue({ 'en-US': 'Navigation' })

  settings.createField('headerSupportText').name('Header Support Text').type('Symbol').required(false)
  settings.createField('headerSupportLink').name('Header Support Link').type('Symbol').required(false)
  settings.createField('headerPromoText').name('Header Promo Text').type('Symbol').required(false)

  settings.changeFieldControl('headerVariant', 'builtin', 'dropdown', {
    helpText: 'Navigation shows the top bar above the main nav. Simple shows the main nav only.'
  })
  settings.changeFieldControl('headerSupportText', 'builtin', 'singleLine', {
    helpText: 'Left of the top bar, e.g. "Questions? Call us at 1-800-000-0000". Leave both this and the promo text empty to hide the top bar.'
  })
  settings.changeFieldControl('headerPromoText', 'builtin', 'singleLine', {
    helpText: 'Right of the top bar, e.g. "Free 2-Day Shipping on orders over $99".'
  })

  // -- Footer

  settings.createField('footerVariant').name('Footer Variant').type('Symbol').required(false).validations([
    { 'in': ['Standard', 'Simple'] }
  ]).defaultValue({ 'en-US': 'Standard' })

  settings.createField('footerTagline').name('Footer Tagline').type('Text').required(false)

  // Figma draws four columns; the limit stops a fifth from silently breaking
  // the row.
  settings.createField('footerMenuColumns').name('Footer Menu Columns').type('Array').required(false)
    .items({
      'type': 'Link',
      'linkType': 'Entry',
      'validations': [{ 'linkContentType': ['navigationMenu'] }]
    })
    .validations([{ 'size': { 'max': 4 } }])

  settings.createField('footerSocialMenu').name('Footer Social Menu').type('Link').required(false)
    .linkType('Entry').validations([{ 'linkContentType': ['navigationMenu'] }])

  settings.createField('footerLegalMenu').name('Footer Legal Menu').type('Link').required(false)
    .linkType('Entry').validations([{ 'linkContentType': ['navigationMenu'] }])

  settings.createField('newsletterHeading').name('Newsletter Heading').type('Symbol').required(false)
  settings.createField('newsletterActionUrl').name('Newsletter Form Action URL').type('Symbol').required(false)

  settings.changeFieldControl('newsletterActionUrl', 'builtin', 'singleLine', {
    helpText: 'Where the footer signup form posts. Leave empty and the form is not rendered at all — there is no default endpoint.'
  })
  settings.changeFieldControl('footerMenuColumns', 'builtin', 'entryLinksEditor', {
    helpText: 'Up to four link columns. Each menu’s title becomes the column heading.'
  })

  // -- Superseded UIkit navbar options
  const retired = [
    'headerAlignment',
    'headerLayout',
    'headerContainerWidth',
    'headerMobileBreakpoint',
    'headerTransparent',
    'headerDropbar',
    'headerDropdownHover',
    'headerDropdownAnimation',
    'headerDropdownAlign',
    'headerDropdownDuration',
    'headerDropdownDelayHide',
    'headerSticky'
  ]

  retired.forEach((field) => {
    settings.editField(field).omitted(true).disabled(true)
  })
}
