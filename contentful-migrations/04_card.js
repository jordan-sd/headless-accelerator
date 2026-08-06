
module.exports = function (migration) {
  // Create the card content type
  const card = migration.createContentType('card').name('Card').displayField('title')

  // Card title
  card.createField('title').name('Title').type('Symbol').required(false)

  // Rich text content
  card.createField('content').name('Content').type('RichText').required(false).validations([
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
  card.createField('htmlContent').name('HTML Content').type('Text').required(false)

  // Image
  card.createField('image').name('Image').type('Link').required(false).linkType('Asset').validations([
    {
      linkMimetypeGroup: ['image']
    }
  ])

  // Image position
  card.createField('imagePosition').name('Image Position').type('Symbol').required(false).validations([
    {
      in: ['Top', 'Bottom', 'Left', 'Right']
    }
  ]).defaultValue({ 'en-US': 'Top' })

  // Card style
  card.createField('style').name('Style').type('Symbol').required(false).validations([
    {
      in: ['Default', 'Primary', 'Secondary']
    }
  ]).defaultValue({ 'en-US': 'Default' })

  // Card size
  card.createField('size').name('Size').type('Symbol').required(false).validations([
    {
      in: ['Small', 'Default', 'Large']
    }
  ]).defaultValue({ 'en-US': 'Default' })

  // Hover effect
  card.createField('hover').name('Hover Effect').type('Boolean').required(false).defaultValue({ 'en-US': false })

  // Badge text
  card.createField('badge').name('Badge').type('Symbol').required(false)

  // Header title (alternative to main title)
  card.createField('headerTitle').name('Header Title').type('Symbol').required(false)

  // Footer content
  card.createField('footerContent').name('Footer Content').type('Text').required(false)

  // Link URL
  card.createField('link').name('Link').type('Symbol').required(false)

  // Link text (for button)
  card.createField('linkText').name('Link Text').type('Symbol').required(false)
}
