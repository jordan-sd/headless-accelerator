
module.exports = function (migration) {
  // Create accordion item content type
  const accordionItem = migration.createContentType('accordionItem').name('Accordion Item').displayField('title')

  // Item title
  accordionItem.createField('title').name('Title').type('Symbol').required(true)

  // Rich text content
  accordionItem.createField('content').name('Content').type('RichText').required(false).validations([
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

  // HTML content (alternative to rich text)
  accordionItem.createField('htmlContent').name('HTML Content').type('Text').required(false)

  // Open by default
  accordionItem.createField('openByDefault').name('Open by Default').type('Boolean').required(false).defaultValue({ 'en-US': false })
}
