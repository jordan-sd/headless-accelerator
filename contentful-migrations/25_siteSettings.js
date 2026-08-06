module.exports = function (migration) {
  const siteSettings = migration.createContentType('siteSettings').name('Site Settings').displayField('title')
  siteSettings.createField('title').name('Title').type('Symbol').required(true)

  siteSettings.createField('headerMenu').name('Header Menu').type('Link').linkType('Entry').required(false).validations([
    {
      'linkContentType': [
        'navigationMenu'
      ]
    }
  ])

  siteSettings.createField('footerMenu').name('Footer Menu').type('Link').linkType('Entry').required(false).validations([
    {
      'linkContentType': [
        'navigationMenu'
      ]
    }
  ])

  siteSettings.createField('defaultSeoTitle').name('Default SEO Title').type('Symbol').required(false)
  siteSettings.createField('defaultSeoDescription').name('Default SEO Description').type('Text').required(false)

  siteSettings.createField('customScripts').name('Custom Scripts').type('Text').required(false)
  siteSettings.createField('customStyles').name('Custom Styles').type('Text').required(false)

  // UI Kit Specific settings for Header Navigation
  siteSettings.createField('headerSticky').name('Header Sticky').type('Boolean').required(false).defaultValue({ 'en-US': true })

  siteSettings.createField('headerAlignment').name('Header Alignment').type('Symbol').required(false).validations([
    {
      'in': [
        'left',
        'right',
        'center'
      ]
    }
  ]).defaultValue({ 'en-US': 'left' })

  siteSettings.createField('headerDropdownHover').name('Header Dropdown Hover').type('Boolean').required(false).defaultValue({ 'en-US': true })

  siteSettings.createField('headerDropdownAnimation').name('Header Dropdown Animation').type('Symbol').required(false).validations([
    {
      'in': [
        'uk-animation-fade',
        'uk-animation-slide-top-small',
        'uk-animation-slide-bottom-small',
        'uk-animation-scale-up'
      ]
    }
  ]).defaultValue({ 'en-US': 'uk-animation-slide-top-small' })
}
