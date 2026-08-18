
module.exports = function (migration) {
  const section = migration.createContentType('section').name('Section').displayField('title')
  section.createField('title').name('Title').type('Symbol').required(true)
  section.createField('style').name('Style').type('Symbol').required(true).validations([
    {
      'in': [
        'Default',
        'Primary',
        'Secondary',
        'Muted'
      ]
    }
  ])
  section.createField('backgroundImage').name('Background Image').type('Link').linkType('Asset').required(false).validations([
    {
      'linkMimetypeGroup': [
        'image'
      ]
    }
  ])
  section.createField('size').name('Size').type('Symbol').required(true).validations([
    {
      'in': [
        'Default',
        'XSmall',
        'Small',
        'Large',
        'XLarge'
      ]
    }
  ]).defaultValue({ 'en-US': 'Default' })
  section.createField('removeVerticalPadding').name('Remove Vertical Padding').type('Boolean').required(false).defaultValue({ 'en-US': false })
  section.createField('addContainer').name('Add Container').type('Boolean').required(false).defaultValue({ 'en-US': false })
  // Phase 0 removed the eleven UIkit-primitive content types this field used to
  // validate against. Phase 3 re-adds a linkContentType list naming the Figma
  // section types (mediaHero, textAccordion, trustReviews, ...) as each one is
  // migrated. Until then the field accepts any entry so that `npm run migrate`
  // still applies cleanly to a fresh environment.
  section.createField('components').name('Components').type('Array').required(false).items({
    'type': 'Link',
    'linkType': 'Entry'
  })
}
