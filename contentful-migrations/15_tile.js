module.exports = function (migration) {
  // Create the tile content type
  const tile = migration.createContentType('tile')
    .name('Tile')
    .description('Styled content block using UI Kit tile component')
    .displayField('title')

  // Tile title
  tile.createField('title')
    .name('Title')
    .type('Symbol')
    .required(false)

  // Rich text content
  tile.createField('content')
    .name('Content')
    .type('RichText')
    .required(false)

  // HTML content
  tile.createField('htmlContent')
    .name('HTML Content')
    .type('Text')
    .required(false)

  // Tile style
  tile.createField('style')
    .name('Style')
    .type('Symbol')
    .required(true)
    .validations([
      {
        in: ['Default', 'Muted', 'Primary', 'Secondary']
      }
    ])
    .defaultValue({ 'en-US': 'Default' })

  // Padding modifier
  tile.createField('padding')
    .name('Padding')
    .type('Symbol')
    .required(false)
    .validations([
      {
        in: ['Default', 'Small', 'Large', 'Remove']
      }
    ])
    .defaultValue({ 'en-US': 'Default' })

  // Preserve color flag
  tile.createField('preserveColor')
    .name('Preserve Color')
    .type('Boolean')
    .required(false)
    .defaultValue({ 'en-US': false })

  // Child component reference (initially excluding 'grid' to prevent circular dependencies during creation)
  tile.createField('childComponent')
    .name('Child Component')
    .type('Link')
    .required(false)
    .validations([
      {
        linkContentType: [
          'accordion',
          'article',
          'card',
          'cover',
          'customHtml',
          'imageHotspot',
          'product',
          'slider',
          'slideshow'
        ]
      }
    ])
    .linkType('Entry')
}
