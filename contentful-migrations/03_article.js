
module.exports = function (migration) {
  const article = migration.createContentType('article').name('Article').displayField('title')
  article.createField('title').name('Title').type('Symbol').required(true)
  article.createField('author').name('Author').type('Symbol').required(false)
  article.createField('leadText').name('Lead Text').type('Symbol').required(false)
  article.createField('markdown').name('Markdown').type('Text').required(false)
  article.createField('richText').name('Rich Text').type('RichText').required(false).validations([
    {
      'enabledMarks': [
        'bold',
        'italic',
        'underline',
        'code',
        'superscript',
        'subscript'
      ],
      'message': 'Only bold, italic, underline, code, superscript, and subscript marks are allowed'
    },
    {
      'enabledNodeTypes': [
        'heading-1',
        'heading-2',
        'heading-3',
        'heading-4',
        'heading-5',
        'heading-6',
        'ordered-list',
        'unordered-list',
        'hr',
        'blockquote',
        'embedded-entry-block',
        'embedded-asset-block',
        'table',
        'hyperlink',
        'entry-hyperlink',
        'asset-hyperlink',
        'embedded-entry-inline'
      ],
      'message': 'Only heading 1, heading 2, heading 3, heading 4, heading 5, heading 6, ordered list, unordered list, horizontal rule, quote, block entry, asset, table, link to Url, link to entry, link to asset, and inline entry nodes are allowed'
    },
    {
      'nodes': {}
    }
  ])
  article.createField('rawHtml').name('Raw HTML').type('Text').required(false)
}
