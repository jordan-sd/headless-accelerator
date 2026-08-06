
module.exports = function (migration) {
  const seoText = migration.createContentType('seoText').name('SEO Text').displayField('title')
  seoText.createField('title').name('Title').type('Symbol').required(true)
  seoText.createField('copy').name('Copy').type('Text').required(false)
}
