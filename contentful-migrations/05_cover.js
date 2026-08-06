
module.exports = function (migration) {
  const cover = migration.createContentType('cover').name('Cover').displayField('title')
  cover.createField('title').name('Title').type('Symbol').required(true)
  cover.createField('media').name('Media').type('Link').linkType('Asset').required(false).validations([
    {
      'linkMimetypeGroup': [
        'image',
        'video'
      ]
    }
  ])
  cover.createField('embedCode').name('Embed Code').type('Text').required(false)
  cover.createField('responsive').name('Responsive').type('Boolean').required(false)
  cover.createField('width').name('Width').type('Integer').required(false)
  cover.createField('height').name('Height').type('Integer').required(false)
}
