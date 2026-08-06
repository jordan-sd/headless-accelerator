module.exports = function (migration) {
  const slider = migration
    .createContentType('slider')
    .name('Slider')
    .description('Responsive carousel slider component using UI Kit')
    .displayField('title')

  slider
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

  slider
    .createField('slides')
    .name('Slides')
    .type('Array')
    .localized(false)
    .required(true)
    .validations([
      {
        size: { min: 1, max: 20 }
      }
    ])
    .disabled(false)
    .omitted(false)
    .items({
      type: 'Link',
      validations: [
        {
          linkContentType: ['sliderItem']
        }
      ],
      linkType: 'Entry'
    })

  slider
    .createField('slideWidth')
    .name('Slide Width')
    .type('Symbol')
    .localized(false)
    .required(false)
    .validations([
      {
        in: [
          '1-1',
          '1-2',
          '1-3',
          '1-4',
          '1-5',
          '1-6',
          '2-3',
          '3-4',
          '2-5',
          '3-5',
          '4-5',
          'auto',
          'expand'
        ]
      }
    ])
    .disabled(false)
    .omitted(false)

  slider
    .createField('slideWidthTablet')
    .name('Slide Width (Tablet)')
    .type('Symbol')
    .localized(false)
    .required(false)
    .validations([
      {
        in: [
          '1-1',
          '1-2',
          '1-3',
          '1-4',
          '1-5',
          '1-6',
          '2-3',
          '3-4',
          '2-5',
          '3-5',
          '4-5',
          'auto',
          'expand'
        ]
      }
    ])
    .disabled(false)
    .omitted(false)

  slider
    .createField('slideWidthDesktop')
    .name('Slide Width (Desktop)')
    .type('Symbol')
    .localized(false)
    .required(false)
    .validations([
      {
        in: [
          '1-1',
          '1-2',
          '1-3',
          '1-4',
          '1-5',
          '1-6',
          '2-3',
          '3-4',
          '2-5',
          '3-5',
          '4-5',
          'auto',
          'expand'
        ]
      }
    ])
    .disabled(false)
    .omitted(false)

  slider
    .createField('gap')
    .name('Gap Between Slides')
    .type('Symbol')
    .localized(false)
    .required(false)
    .validations([
      {
        in: [
          'none',
          'small',
          'medium',
          'large',
          'collapse'
        ]
      }
    ])
    .disabled(false)
    .omitted(false)

  slider
    .createField('center')
    .name('Center Active Slide')
    .type('Boolean')
    .localized(false)
    .required(false)
    .disabled(false)
    .omitted(false)

  slider
    .createField('autoplay')
    .name('Autoplay')
    .type('Boolean')
    .localized(false)
    .required(false)
    .disabled(false)
    .omitted(false)

  slider
    .createField('autoplayInterval')
    .name('Autoplay Interval (ms)')
    .type('Integer')
    .localized(false)
    .required(false)
    .validations([
      {
        range: { min: 1000, max: 30000 }
      }
    ])
    .disabled(false)
    .omitted(false)

  slider
    .createField('pauseOnHover')
    .name('Pause on Hover')
    .type('Boolean')
    .localized(false)
    .required(false)
    .disabled(false)
    .omitted(false)

  slider
    .createField('infinite')
    .name('Infinite Scrolling')
    .type('Boolean')
    .localized(false)
    .required(false)
    .disabled(false)
    .omitted(false)

  slider
    .createField('sets')
    .name('Slide in Sets')
    .type('Boolean')
    .localized(false)
    .required(false)
    .disabled(false)
    .omitted(false)

  slider
    .createField('navigation')
    .name('Navigation Type')
    .type('Symbol')
    .localized(false)
    .required(false)
    .validations([
      {
        in: [
          'none',
          'arrows',
          'dots',
          'both',
          'outside-arrows'
        ]
      }
    ])
    .disabled(false)
    .omitted(false)

  slider
    .createField('navigationPosition')
    .name('Navigation Position')
    .type('Symbol')
    .localized(false)
    .required(false)
    .validations([
      {
        in: [
          'inside',
          'outside',
          'below'
        ]
      }
    ])
    .disabled(false)
    .omitted(false)

  slider
    .createField('navigationStyle')
    .name('Navigation Style')
    .type('Symbol')
    .localized(false)
    .required(false)
    .validations([
      {
        in: [
          'default',
          'primary',
          'light',
          'dark'
        ]
      }
    ])
    .disabled(false)
    .omitted(false)

  slider
    .createField('parallax')
    .name('Parallax Animation')
    .type('Boolean')
    .localized(false)
    .required(false)
    .disabled(false)
    .omitted(false)

  slider
    .createField('viewportHeight')
    .name('Viewport Height')
    .type('Boolean')
    .localized(false)
    .required(false)
    .disabled(false)
    .omitted(false)

  slider
    .createField('minHeight')
    .name('Minimum Height (px)')
    .type('Integer')
    .localized(false)
    .required(false)
    .validations([
      {
        range: { min: 100, max: 2000 }
      }
    ])
    .disabled(false)
    .omitted(false)

  slider
    .createField('containerClass')
    .name('Container CSS Class')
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

  slider
    .createField('sliderClass')
    .name('Slider CSS Class')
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
