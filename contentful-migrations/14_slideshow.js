module.exports = function (migration) {
  const slideshow = migration
    .createContentType('slideshow')
    .name('Slideshow')
    .description('Full-screen slideshow component using UI Kit with background images/videos')
    .displayField('title')

  slideshow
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

  slideshow
    .createField('slides')
    .name('Slides')
    .type('Array')
    .localized(false)
    .required(true)
    .validations([
      {
        size: { min: 1, max: 15 }
      }
    ])
    .disabled(false)
    .omitted(false)
    .items({
      type: 'Link',
      validations: [
        {
          linkContentType: ['slideshowSlide']
        }
      ],
      linkType: 'Entry'
    })

  slideshow
    .createField('animation')
    .name('Animation Type')
    .type('Symbol')
    .localized(false)
    .required(false)
    .validations([
      {
        in: [
          'slide',
          'fade',
          'scale',
          'pull',
          'push'
        ]
      }
    ])
    .disabled(false)
    .omitted(false)

  slideshow
    .createField('autoplay')
    .name('Autoplay')
    .type('Boolean')
    .localized(false)
    .required(false)
    .disabled(false)
    .omitted(false)

  slideshow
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

  slideshow
    .createField('pauseOnHover')
    .name('Pause on Hover')
    .type('Boolean')
    .localized(false)
    .required(false)
    .disabled(false)
    .omitted(false)

  slideshow
    .createField('infinite')
    .name('Infinite Scrolling')
    .type('Boolean')
    .localized(false)
    .required(false)
    .disabled(false)
    .omitted(false)

  slideshow
    .createField('draggable')
    .name('Enable Dragging')
    .type('Boolean')
    .localized(false)
    .required(false)
    .disabled(false)
    .omitted(false)

  slideshow
    .createField('ratio')
    .name('Aspect Ratio')
    .type('Symbol')
    .localized(false)
    .required(false)
    .validations([
      {
        in: [
          '16:9',
          '4:3',
          '3:2',
          '21:9',
          '1:1',
          '9:16',
          'false'
        ]
      }
    ])
    .disabled(false)
    .omitted(false)

  slideshow
    .createField('minHeight')
    .name('Minimum Height (px)')
    .type('Integer')
    .localized(false)
    .required(false)
    .validations([
      {
        range: { min: 200, max: 2000 }
      }
    ])
    .disabled(false)
    .omitted(false)

  slideshow
    .createField('maxHeight')
    .name('Maximum Height (px)')
    .type('Integer')
    .localized(false)
    .required(false)
    .validations([
      {
        range: { min: 300, max: 3000 }
      }
    ])
    .disabled(false)
    .omitted(false)

  slideshow
    .createField('viewportHeight')
    .name('Viewport Height')
    .type('Boolean')
    .localized(false)
    .required(false)
    .disabled(false)
    .omitted(false)

  slideshow
    .createField('viewportMinHeight')
    .name('Viewport Min Height (px)')
    .type('Integer')
    .localized(false)
    .required(false)
    .validations([
      {
        range: { min: 200, max: 1000 }
      }
    ])
    .disabled(false)
    .omitted(false)

  slideshow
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
          'thumbnails'
        ]
      }
    ])
    .disabled(false)
    .omitted(false)

  slideshow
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
          'bottom'
        ]
      }
    ])
    .disabled(false)
    .omitted(false)

  slideshow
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

  slideshow
    .createField('parallax')
    .name('Parallax Scrolling')
    .type('Boolean')
    .localized(false)
    .required(false)
    .disabled(false)
    .omitted(false)

  slideshow
    .createField('parallaxStart')
    .name('Parallax Start')
    .type('Symbol')
    .localized(false)
    .required(false)
    .validations([
      {
        size: { max: 50 }
      }
    ])
    .disabled(false)
    .omitted(false)

  slideshow
    .createField('parallaxEnd')
    .name('Parallax End')
    .type('Symbol')
    .localized(false)
    .required(false)
    .validations([
      {
        size: { max: 50 }
      }
    ])
    .disabled(false)
    .omitted(false)

  slideshow
    .createField('easing')
    .name('Animation Easing')
    .type('Symbol')
    .localized(false)
    .required(false)
    .validations([
      {
        in: [
          'ease',
          'ease-in',
          'ease-out',
          'ease-in-out',
          'linear'
        ]
      }
    ])
    .disabled(false)
    .omitted(false)

  slideshow
    .createField('velocity')
    .name('Animation Velocity')
    .type('Number')
    .localized(false)
    .required(false)
    .validations([
      {
        range: { min: 0.1, max: 5.0 }
      }
    ])
    .disabled(false)
    .omitted(false)

  slideshow
    .createField('startIndex')
    .name('Start Index')
    .type('Integer')
    .localized(false)
    .required(false)
    .validations([
      {
        range: { min: 0, max: 20 }
      }
    ])
    .disabled(false)
    .omitted(false)

  slideshow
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

  slideshow
    .createField('slideshowClass')
    .name('Slideshow CSS Class')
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
