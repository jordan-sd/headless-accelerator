module.exports = function (migration) {
  // Create the grid content type
  const grid = migration.createContentType('grid')
    .name('Grid')
    .description('Responsive grid layout component using UI Kit')
    .displayField('title')

  // Grid title
  grid.createField('title')
    .name('Title')
    .type('Symbol')
    .required(false)

  // Grid items - references to other components (including 'tile')
  grid.createField('items')
    .name('Items')
    .type('Array')
    .required(true)
    .items({
      type: 'Link',
      validations: [
        {
          linkContentType: [
            'accordion',
            'article',
            'card',
            'cover',
            'customHtml',
            'grid',
            'imageHotspot',
            'product',
            'slider',
            'slideshow',
            'tile'
          ]
        }
      ],
      linkType: 'Entry'
    })

  // Gap size
  grid.createField('gapSize')
    .name('Gap Size')
    .type('Symbol')
    .required(false)
    .validations([
      {
        in: ['Default', 'Small', 'Medium', 'Large', 'Collapse']
      }
    ])
    .defaultValue({ 'en-US': 'Default' })

  // Width classes for different breakpoints
  grid.createField('widthDefault')
    .name('Width (All Screens)')
    .type('Symbol')
    .required(false)
    .validations([
      {
        in: [
          '1-1',
          '1-2',
          '1-3',
          '2-3',
          '1-4',
          '3-4',
          '1-5',
          '2-5',
          '3-5',
          '4-5',
          '1-6',
          '5-6',
          'auto',
          'expand'
        ]
      }
    ])

  grid.createField('widthSmall')
    .name('Width @s (640px+)')
    .type('Symbol')
    .required(false)
    .validations([
      {
        in: [
          '1-1',
          '1-2',
          '1-3',
          '2-3',
          '1-4',
          '3-4',
          '1-5',
          '2-5',
          '3-5',
          '4-5',
          '1-6',
          '5-6',
          'auto',
          'expand'
        ]
      }
    ])

  grid.createField('widthMedium')
    .name('Width @m (960px+)')
    .type('Symbol')
    .required(false)
    .validations([
      {
        in: [
          '1-1',
          '1-2',
          '1-3',
          '2-3',
          '1-4',
          '3-4',
          '1-5',
          '2-5',
          '3-5',
          '4-5',
          '1-6',
          '5-6',
          'auto',
          'expand'
        ]
      }
    ])

  grid.createField('widthLarge')
    .name('Width @l (1200px+)')
    .type('Symbol')
    .required(false)
    .validations([
      {
        in: [
          '1-1',
          '1-2',
          '1-3',
          '2-3',
          '1-4',
          '3-4',
          '1-5',
          '2-5',
          '3-5',
          '4-5',
          '1-6',
          '5-6',
          'auto',
          'expand'
        ]
      }
    ])

  grid.createField('widthXLarge')
    .name('Width @xl (1600px+)')
    .type('Symbol')
    .required(false)
    .validations([
      {
        in: [
          '1-1',
          '1-2',
          '1-3',
          '2-3',
          '1-4',
          '3-4',
          '1-5',
          '2-5',
          '3-5',
          '4-5',
          '1-6',
          '5-6',
          'auto',
          'expand'
        ]
      }
    ])

  // Grid modifiers
  grid.createField('matchHeight')
    .name('Match Height')
    .type('Boolean')
    .required(false)
    .defaultValue({ 'en-US': false })

  grid.createField('divider')
    .name('Divider')
    .type('Boolean')
    .required(false)
    .defaultValue({ 'en-US': false })

  grid.createField('textAlign')
    .name('Text Align')
    .type('Symbol')
    .required(false)
    .validations([
      {
        in: ['Left', 'Center', 'Right']
      }
    ])

  // Edit tile content type to add 'grid' validation now that grid exists
  const tile = migration.editContentType('tile')
  tile.editField('childComponent')
    .validations([
      {
        linkContentType: [
          'accordion',
          'article',
          'card',
          'cover',
          'customHtml',
          'grid',
          'imageHotspot',
          'product',
          'slider',
          'slideshow'
        ]
      }
    ])
}
