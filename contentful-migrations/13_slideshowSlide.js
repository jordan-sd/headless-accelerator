module.exports = function (migration) {
  const slideshowSlide = migration
    .createContentType('slideshowSlide')
    .name('Slideshow Slide')
    .description('Individual slide item for the slideshow component')
    .displayField('title')

  slideshowSlide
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

  slideshowSlide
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

  slideshowSlide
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

  slideshowSlide
    .createField('backgroundImage')
    .name('Background Image')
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

  slideshowSlide
    .createField('backgroundVideo')
    .name('Background Video')
    .type('Link')
    .localized(false)
    .required(false)
    .validations([
      {
        linkMimetypeGroup: ['video']
      }
    ])
    .disabled(false)
    .omitted(false)
    .linkType('Asset')

  slideshowSlide
    .createField('backgroundVideoUrl')
    .name('Background Video URL')
    .type('Symbol')
    .localized(false)
    .required(false)
    .validations([
      {
        size: { max: 500 }
      },
      {
        regexp: {
          pattern: '^(https?:\\/\\/|\\/).*$',
          flags: null
        },
        message: 'Please enter a valid URL starting with http://, https://, or /'
      }
    ])
    .disabled(false)
    .omitted(false)

  slideshowSlide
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

  slideshowSlide
    .createField('contentSize')
    .name('Content Size')
    .type('Symbol')
    .localized(false)
    .required(false)
    .validations([
      {
        in: [
          'small',
          'medium',
          'large',
          'xlarge'
        ]
      }
    ])
    .disabled(false)
    .omitted(false)

  slideshowSlide
    .createField('overlayStyle')
    .name('Overlay Style')
    .type('Symbol')
    .localized(false)
    .required(false)
    .validations([
      {
        in: [
          'none',
          'light',
          'dark',
          'primary',
          'secondary',
          'overlay-default',
          'overlay-primary'
        ]
      }
    ])
    .disabled(false)
    .omitted(false)

  slideshowSlide
    .createField('kenBurnsEffect')
    .name('Ken Burns Effect')
    .type('Boolean')
    .localized(false)
    .required(false)
    .disabled(false)
    .omitted(false)

  slideshowSlide
    .createField('kenBurnsDirection')
    .name('Ken Burns Direction')
    .type('Symbol')
    .localized(false)
    .required(false)
    .validations([
      {
        in: [
          'normal',
          'reverse'
        ]
      }
    ])
    .disabled(false)
    .omitted(false)

  slideshowSlide
    .createField('kenBurnsOrigin')
    .name('Ken Burns Transform Origin')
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

  slideshowSlide
    .createField('parallaxEffects')
    .name('Parallax Effects')
    .type('Text')
    .localized(false)
    .required(false)
    .validations([
      {
        size: { max: 1000 }
      }
    ])
    .disabled(false)
    .omitted(false)

  slideshowSlide
    .createField('transitionEffects')
    .name('Transition Effects')
    .type('Symbol')
    .localized(false)
    .required(false)
    .validations([
      {
        in: [
          'none',
          'fade',
          'scale-up',
          'scale-down',
          'slide-top',
          'slide-bottom',
          'slide-left',
          'slide-right'
        ]
      }
    ])
    .disabled(false)
    .omitted(false)

  slideshowSlide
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

  slideshowSlide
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

  slideshowSlide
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

  slideshowSlide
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
}
