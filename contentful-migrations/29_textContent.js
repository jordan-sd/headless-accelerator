
// Text / Content — the reference section content type.
//
// Figma: Text / Content (node 2465:11498). Renderer:
// netlify/lib/sections/text-content.js. This is the pattern every Phase 3
// section follows; see docs/section-authoring.md.

module.exports = function (migration) {
  const textContent = migration.createContentType('textContent')
    .name('Text / Content')
    .description('A heading over body copy. Figma: Text / Content.')
    .displayField('heading')

  textContent.createField('heading').name('Heading').type('Symbol').required(true)

  textContent.createField('headingHighlight').name('Heading Lead-in').type('Symbol').required(false)

  textContent.createField('body').name('Body').type('RichText').required(true).validations([
    {
      'enabledMarks': ['bold', 'italic', 'underline'],
      'message': 'Only bold, italic and underline are styled in this section.'
    },
    {
      // Only node types the section's SCSS actually styles. An editor cannot
      // insert something that would render unstyled.
      'enabledNodeTypes': [
        'heading-3',
        'heading-4',
        'ordered-list',
        'unordered-list',
        'hr',
        'blockquote',
        'hyperlink'
      ],
      'message': 'Only heading 3, heading 4, lists, horizontal rule, quote and links are allowed.'
    },
    { 'nodes': {} }
  ])

  textContent.createField('size').name('Size').type('Symbol').required(false).validations([
    { 'in': ['Large', 'Small'] }
  ]).defaultValue({ 'en-US': 'Large' })

  textContent.changeFieldControl('headingHighlight', 'builtin', 'singleLine', {
    helpText: 'Optional. Renders in brand colour immediately before the heading, as one sentence.'
  })
  textContent.changeFieldControl('size', 'builtin', 'dropdown', {
    helpText: 'Large uses a bigger heading and body size. Matches the Figma variants.'
  })

  // Register the type on the section wrapper so editors can add it to a page.
  // Phase 0 emptied this list; each Phase 3 section appends itself the same way.
  migration.editContentType('section')
    .editField('components')
    .items({
      'type': 'Link',
      'linkType': 'Entry',
      'validations': [{ 'linkContentType': ['textContent'] }]
    })
}
