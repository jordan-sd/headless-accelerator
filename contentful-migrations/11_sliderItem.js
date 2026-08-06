module.exports = function (migration) {
  const sliderItem = migration
    .createContentType('sliderItem')
    .name('Slider Item')
    .description('Individual slide item for the slider component')
    .displayField('title')

  sliderItem
    .createField('title')
    .name('Title')
    .type('Symbol')
    .localized(false)
    .required(true)
    .validations([
      {
        size: { max: 255 }
      }
    ])
    .disabled(false)
    .omitted(false)

  sliderItem
    .createField('content')
    .name('Content')
    .type('RichText')
    .localized(false)
    .required(false)
    .validations([
      {
        enabledMarks: [
          'bold',
          'italic',
          'underline',
          'code'
        ],
        message: 'Only bold, italic, underline, and code marks are allowed'
      },
      {
        enabledNodeTypes: [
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
          'hyperlink',
          'entry-hyperlink',
          'asset-hyperlink',
          'embedded-entry-inline'
        ],
        message: 'Only heading 1, heading 2, heading 3, heading 4, heading 5, heading 6, ordered list, unordered list, horizontal rule, quote, block entry, asset, link to Url, link to entry, link to asset, and inline entry nodes are allowed'
      },
      {
        nodes: {
          'asset-hyperlink': [
            {
              size: { min: 1, max: 1 }
            }
          ],
          'embedded-asset-block': [
            {
              size: { min: 1, max: 1 }
            }
          ],
          'embedded-entry-block': [
            {
              size: { min: 1, max: 1 }
            }
          ],
          'embedded-entry-inline': [
            {
              size: { min: 1, max: 1 }
            }
          ],
          'entry-hyperlink': [
            {
              size: { min: 1, max: 1 }
            }
          ]
        }
      }
    ])
    .disabled(false)
    .omitted(false)

  sliderItem
    .createField('htmlContent')
    .name('HTML Content')
    .type('Text')
    .localized(false)
    .required(false)
    .validations([
      {
        size: { max: 50000 }
      }
    ])
    .disabled(false)
    .omitted(false)

  sliderItem
    .createField('image')
    .name('Image')
    .type('Link')
    .localized(false)
    .required(false)
    .validations([
      {
        linkMimetypeGroup: ['image']
      }
    ])
    .disabled(false)
    .omitted(false)
    .linkType('Asset')

  sliderItem
    .createField('imagePosition')
    .name('Image Position')
    .type('Symbol')
    .localized(false)
    .required(false)
    .validations([
      {
        in: [
          'background',
          'above-content',
          'below-content',
          'left-content',
          'right-content'
        ]
      }
    ])
    .disabled(false)
    .omitted(false)

  sliderItem
    .createField('overlayColor')
    .name('Overlay Color')
    .type('Symbol')
    .localized(false)
    .required(false)
    .validations([
      {
        in: [
          'light',
          'dark',
          'primary',
          'secondary',
          'none'
        ]
      }
    ])
    .disabled(false)
    .omitted(false)

  sliderItem
    .createField('contentPosition')
    .name('Content Position')
    .type('Symbol')
    .localized(false)
    .required(false)
    .validations([
      {
        in: [
          'top-left',
          'top-center',
          'top-right',
          'center-left',
          'center',
          'center-right',
          'bottom-left',
          'bottom-center',
          'bottom-right'
        ]
      }
    ])
    .disabled(false)
    .omitted(false)

  sliderItem
    .createField('slideClass')
    .name('Slide CSS Class')
    .type('Symbol')
    .localized(false)
    .required(false)
    .validations([
      {
        size: { max: 255 }
      }
    ])
    .disabled(false)
    .omitted(false)

  sliderItem
    .createField('link')
    .name('Link')
    .type('Symbol')
    .localized(false)
    .required(false)
    .validations([
      {
        size: { max: 500 }
      }
    ])
    .disabled(false)
    .omitted(false)

  sliderItem
    .createField('linkText')
    .name('Link Text')
    .type('Symbol')
    .localized(false)
    .required(false)
    .validations([
      {
        size: { max: 100 }
      }
    ])
    .disabled(false)
    .omitted(false)

  sliderItem
    .createField('linkStyle')
    .name('Link Style')
    .type('Symbol')
    .localized(false)
    .required(false)
    .validations([
      {
        in: [
          'button-default',
          'button-primary',
          'button-secondary',
          'button-danger',
          'button-text',
          'link'
        ]
      }
    ])
    .disabled(false)
    .omitted(false)
}
