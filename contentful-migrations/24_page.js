
module.exports = function (migration) {
  const page = migration.createContentType('page').name('Page').displayField('title')
  page.createField('title').name('Title').type('Symbol').required(true)
  page.createField('slug').name('Slug').type('Symbol').required(true).validations([{ 'unique': true }, { 'regexp': { 'pattern': '^[a-z0-9\\/]+(?:-[a-z0-9\\/]+)*$', 'flags': null } }])
  page.createField('seoTitle').name('SEO Title').type('Symbol').required(false)
  page.createField('seoDescription').name('SEO Description').type('Text').required(false)
  page.createField('seoText').name('SEO Text').type('Link').required(false).items({
    'type': 'Link',
    'validations': [
      {
        'linkContentType': [
          'seoText'
        ]
      },
      {
        'relationshipType': [
          'Composition'
        ]
      }
    ],
    'linkType': 'Entry'
  })
  page.createField('sections').name('Sections').type('Array').required(false).items({
    'type': 'Link',
    'validations': [
      {
        'linkContentType': [
          'section'
        ]
      }
    ],
    'linkType': 'Entry'
  })
}
