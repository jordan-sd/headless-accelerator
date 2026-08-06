
module.exports = function (migration) {
  // Create the main accordion content type
  const accordion = migration.createContentType('accordion').name('Accordion').displayField('title')

  // Accordion title (optional heading)
  accordion.createField('title').name('Title').type('Symbol').required(false)

  // Accordion items - array of references to accordion item content type
  accordion.createField('items').name('Accordion Items').type('Array').required(true).items({
    type: 'Link',
    linkType: 'Entry',
    validations: [
      {
        linkContentType: ['accordionItem']
      }
    ]
  })

  // Allow multiple open items
  accordion.createField('allowMultiple').name('Allow Multiple Open').type('Boolean').required(false).defaultValue({ 'en-US': false })

  // Allow all items to be collapsed
  accordion.createField('collapsible').name('Collapsible').type('Boolean').required(false).defaultValue({ 'en-US': true })

  // Animation enabled
  accordion.createField('animation').name('Animation').type('Boolean').required(false).defaultValue({ 'en-US': true })

  // Animation duration
  accordion.createField('duration').name('Duration (ms)').type('Integer').required(false).defaultValue({ 'en-US': 200 }).validations([
    {
      range: {
        min: 0,
        max: 5000
      }
    }
  ])
}
