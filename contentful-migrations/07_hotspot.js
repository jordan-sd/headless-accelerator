
module.exports = function (migration) {
  // Create individual hotspot content type
  const hotspot = migration.createContentType('hotspot').name('Hotspot').displayField('title')

  // Hotspot title
  hotspot.createField('title').name('Title').type('Symbol').required(true)

  // Position coordinates (percentages)
  hotspot.createField('positionX').name('Position X (%)').type('Number').required(true).validations([
    {
      range: {
        min: 0,
        max: 100
      }
    }
  ])

  hotspot.createField('positionY').name('Position Y (%)').type('Number').required(true).validations([
    {
      range: {
        min: 0,
        max: 100
      }
    }
  ])

  // Rich text content
  hotspot.createField('content').name('Content').type('RichText').required(false).validations([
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
  hotspot.createField('htmlContent').name('HTML Content').type('Text').required(false)

  // Drop position
  hotspot.createField('dropPosition').name('Drop Position').type('Symbol').required(false).validations([
    {
      in: [
        'top-left', 'top-center', 'top-right',
        'bottom-left', 'bottom-center', 'bottom-right',
        'left-top', 'left-center', 'left-bottom',
        'right-top', 'right-center', 'right-bottom'
      ]
    }
  ]).defaultValue({ 'en-US': 'bottom-center' })

  // Trigger mode
  hotspot.createField('triggerMode').name('Trigger Mode').type('Symbol').required(false).validations([
    {
      in: ['hover', 'click', 'hover,click']
    }
  ]).defaultValue({ 'en-US': 'hover' })

  // Marker color theme
  hotspot.createField('markerColor').name('Marker Color').type('Symbol').required(false).validations([
    {
      in: ['default', 'light', 'dark']
    }
  ]).defaultValue({ 'en-US': 'default' })

  // Drop width
  hotspot.createField('dropWidth').name('Drop Width').type('Symbol').required(false).validations([
    {
      in: ['auto', 'small', 'medium', 'large', 'xlarge']
    }
  ]).defaultValue({ 'en-US': 'medium' })

  // Animation type
  hotspot.createField('animation').name('Animation').type('Symbol').required(false).validations([
    {
      in: ['fade', 'slide', 'reveal']
    }
  ]).defaultValue({ 'en-US': 'fade' })
}
