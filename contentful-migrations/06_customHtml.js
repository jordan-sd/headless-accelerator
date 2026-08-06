
module.exports = function (migration) {
  const customHtml = migration.createContentType('customHtml').name('Custom HTML').displayField('title')

  // Title field - short text
  customHtml.createField('title').name('Title').type('Symbol').required(true)

  // HTML field - long text
  customHtml.createField('html').name('HTML').type('Text').required(true)
}
