import { documentToHtmlString } from '@contentful/rich-text-html-renderer'
import { postData } from '../common/utils'
import ComponentAbstract from './component-abstract'

export default class Slider extends ComponentAbstract {
  type () {
    return this.constructor.name
  }

  getData (contentType, entryId) {
    return postData('/.netlify/functions/gqlrequest', {
      dataSource: 'contentful',
      query: `query($entryId: String!) {
                ${contentType}(id: $entryId, preview: false) {
                    title
                    slidesCollection {
                        items {
                            title
                            content {
                                json
                            }
                            htmlContent
                            image {
                                title
                                description
                                url
                                width
                                height
                                contentType
                            }
                            imagePosition
                            overlayColor
                            contentPosition
                            slideClass
                            link
                            linkText
                            linkStyle
                            sys {
                                id
                            }
                        }
                    }
                    slideWidth
                    slideWidthTablet
                    slideWidthDesktop
                    gap
                    center
                    autoplay
                    autoplayInterval
                    pauseOnHover
                    infinite
                    sets
                    navigation
                    navigationPosition
                    navigationStyle
                    parallax
                    viewportHeight
                    minHeight
                    containerClass
                    sliderClass
                    sys {
                        id
                    }
                }
            }`,
      variables: { entryId: entryId }
    })
      .then(response => response)
  }

  async generateFrontEndComponent (liveData = null) {
    let sliderData
    if (liveData) {
      sliderData = liveData
    } else {
      const response = await this.getData(this.templateId, this.entryId)
      sliderData = response.data.slider
      this.subscribeToLiveUpdates(sliderData)
    }

    // Create main container
    const containerElem = document.createElement('div')
    containerElem.id = sliderData.sys.id
    containerElem.className = sliderData.containerClass || ''

    // Add title if provided
    if (this.validateFieldData(sliderData.title, 'text')) {
      const titleElem = document.createElement('h3')
      titleElem.className = 'uk-margin-bottom'
      titleElem.innerHTML = sliderData.title
      this.applyLivePreviewProps(titleElem, sliderData.sys.id, 'title')

      const wrapperElem = document.createElement('div')
      wrapperElem.append(titleElem)
      wrapperElem.append(containerElem)

      this.addSlider(containerElem, sliderData)
      return wrapperElem
    }

    this.addSlider(containerElem, sliderData)
    return containerElem
  }

  addSlider (containerElem, sliderData) {
    // Create slider element
    const sliderElem = document.createElement('div')
    sliderElem.className = sliderData.sliderClass || ''

    // Build slider attributes
    const sliderAttributes = this.buildSliderAttributes(sliderData)
    sliderElem.setAttribute('uk-slider', sliderAttributes)

    // Add viewport height if enabled
    if (sliderData.viewportHeight) {
      const heightValue = sliderData.minHeight ? `min: ${sliderData.minHeight}` : 'min: 300'
      sliderElem.setAttribute('uk-height-viewport', heightValue)
    }

    // Create slider structure
    this.createSliderStructure(sliderElem, sliderData)

    containerElem.append(sliderElem)
  }

  createSliderStructure (sliderElem, sliderData) {
    // Create position wrapper for outside navigation
    const needsPositionWrapper = sliderData.navigation === 'outside-arrows'
    let contentContainer = sliderElem

    if (needsPositionWrapper) {
      const positionWrapper = document.createElement('div')
      positionWrapper.className = 'uk-position-relative'
      sliderElem.append(positionWrapper)
      contentContainer = positionWrapper
    }

    // Create slider container
    const sliderContainer = document.createElement('div')
    sliderContainer.className = 'uk-slider-container'

    // Create slider items container
    const itemsContainer = document.createElement('div')
    itemsContainer.className = this.getItemsContainerClass(sliderData)

    // Add slides
    if (this.validateFieldData(sliderData.slidesCollection.items, 'array')) {
      sliderData.slidesCollection.items.forEach(slide => {
        this.addSlide(itemsContainer, slide, sliderData)
      })
    }

    sliderContainer.append(itemsContainer)
    contentContainer.append(sliderContainer)

    // Add navigation
    this.addNavigation(contentContainer, sliderData, needsPositionWrapper)
  }

  getItemsContainerClass (sliderData) {
    const baseClass = 'uk-slider-items'
    const classes = [baseClass]

    // Add width classes
    if (sliderData.slideWidth) {
      classes.push(`uk-child-width-${sliderData.slideWidth}`)
    }
    if (sliderData.slideWidthTablet) {
      classes.push(`uk-child-width-${sliderData.slideWidthTablet}@s`)
    }
    if (sliderData.slideWidthDesktop) {
      classes.push(`uk-child-width-${sliderData.slideWidthDesktop}@m`)
    }

    // Add gap class
    if (sliderData.gap && sliderData.gap !== 'none') {
      if (sliderData.gap === 'collapse') {
        classes.push('uk-grid-collapse')
      } else {
        classes.push(`uk-grid-${sliderData.gap}`)
      }
      classes.push('uk-grid')
    }

    // Add viewport height matching
    if (sliderData.viewportHeight) {
      classes.push('uk-grid-match')
    }

    return classes.join(' ')
  }

  addSlide (itemsContainer, slide, sliderData) {
    const slideElem = document.createElement('div')
    slideElem.className = slide.slideClass || ''

    // Handle different image positions
    switch (slide.imagePosition) {
      case 'background':
        this.addBackgroundSlide(slideElem, slide, sliderData)
        break
      case 'above-content':
        this.addImageAboveContent(slideElem, slide)
        break
      case 'below-content':
        this.addImageBelowContent(slideElem, slide)
        break
      case 'left-content':
        this.addImageLeftContent(slideElem, slide)
        break
      case 'right-content':
        this.addImageRightContent(slideElem, slide)
        break
      default:
        this.addDefaultSlide(slideElem, slide)
    }

    itemsContainer.append(slideElem)
  }

  addBackgroundSlide (slideElem, slide, sliderData) {
    // Create cover container for background image
    if (this.validateFieldData(slide.image, 'asset')) {
      const coverContainer = document.createElement('div')
      coverContainer.className = 'uk-cover-container'

      if (sliderData.viewportHeight) {
        coverContainer.className += ' uk-height-1-1'
      }

      const imgElem = document.createElement('img')
      imgElem.src = slide.image.url
      imgElem.alt = slide.image.description || slide.image.title || ''
      imgElem.setAttribute('uk-cover', '')
      imgElem.setAttribute('loading', 'lazy')

      coverContainer.append(imgElem)

      // Add overlay if specified
      if (slide.overlayColor && slide.overlayColor !== 'none') {
        const overlayElem = document.createElement('div')
        overlayElem.className = `uk-overlay uk-overlay-${slide.overlayColor} uk-position-cover`
        coverContainer.append(overlayElem)
      }

      // Add content overlay
      if (this.hasSlideContent(slide)) {
        const contentOverlay = document.createElement('div')
        contentOverlay.className = this.getContentPositionClass(slide.contentPosition)

        this.addSlideContent(contentOverlay, slide)
        coverContainer.append(contentOverlay)
      }

      slideElem.append(coverContainer)
    } else {
      // No background image, just add content
      this.addSlideContent(slideElem, slide)
    }
  }

  addImageAboveContent (slideElem, slide) {
    if (this.validateFieldData(slide.image, 'asset')) {
      this.addSlideImage(slideElem, slide.image)
    }
    this.addSlideContent(slideElem, slide)
  }

  addImageBelowContent (slideElem, slide) {
    this.addSlideContent(slideElem, slide)
    if (this.validateFieldData(slide.image, 'asset')) {
      this.addSlideImage(slideElem, slide.image)
    }
  }

  addImageLeftContent (slideElem, slide) {
    const gridElem = document.createElement('div')
    gridElem.className = 'uk-grid-small uk-flex-middle'
    gridElem.setAttribute('uk-grid', '')

    if (this.validateFieldData(slide.image, 'asset')) {
      const imageCol = document.createElement('div')
      imageCol.className = 'uk-width-auto'
      this.addSlideImage(imageCol, slide.image)
      gridElem.append(imageCol)
    }

    const contentCol = document.createElement('div')
    contentCol.className = 'uk-width-expand'
    this.addSlideContent(contentCol, slide)
    gridElem.append(contentCol)

    slideElem.append(gridElem)
  }

  addImageRightContent (slideElem, slide) {
    const gridElem = document.createElement('div')
    gridElem.className = 'uk-grid-small uk-flex-middle'
    gridElem.setAttribute('uk-grid', '')

    const contentCol = document.createElement('div')
    contentCol.className = 'uk-width-expand'
    this.addSlideContent(contentCol, slide)
    gridElem.append(contentCol)

    if (this.validateFieldData(slide.image, 'asset')) {
      const imageCol = document.createElement('div')
      imageCol.className = 'uk-width-auto'
      this.addSlideImage(imageCol, slide.image)
      gridElem.append(imageCol)
    }

    slideElem.append(gridElem)
  }

  addDefaultSlide (slideElem, slide) {
    // Default card-style slide
    slideElem.className += ' uk-card uk-card-default uk-card-body'

    if (this.validateFieldData(slide.image, 'asset')) {
      slideElem.className = slideElem.className.replace('uk-card-body', '')

      const imgElem = document.createElement('img')
      imgElem.src = slide.image.url
      imgElem.alt = slide.image.description || slide.image.title || ''
      imgElem.className = 'uk-card-media-top'
      imgElem.setAttribute('loading', 'lazy')
      slideElem.append(imgElem)

      const bodyElem = document.createElement('div')
      bodyElem.className = 'uk-card-body'
      this.addSlideContent(bodyElem, slide)
      slideElem.append(bodyElem)
    } else {
      this.addSlideContent(slideElem, slide)
    }
  }

  addSlideImage (container, image) {
    const imgElem = document.createElement('img')
    imgElem.src = image.url
    imgElem.alt = image.description || image.title || ''
    imgElem.setAttribute('loading', 'lazy')

    if (image.width) imgElem.width = image.width
    if (image.height) imgElem.height = image.height

    container.append(imgElem)
  }

  addSlideContent (container, slide) {
    // Add title
    if (this.validateFieldData(slide.title, 'text')) {
      const titleElem = document.createElement('h4')
      titleElem.className = 'uk-card-title'
      titleElem.innerHTML = slide.title
      container.append(titleElem)
    }

    // Add rich text content
    if (this.validateFieldData(slide.content)) {
      const contentDiv = document.createElement('div')
      contentDiv.innerHTML = documentToHtmlString(slide.content.json)
      container.append(contentDiv)
    }

    // Add HTML content
    if (this.validateFieldData(slide.htmlContent, 'text')) {
      const htmlDiv = document.createElement('div')
      htmlDiv.innerHTML = slide.htmlContent
      container.append(htmlDiv)
    }

    // Add link button
    if (this.validateFieldData(slide.link, 'text') && this.validateFieldData(slide.linkText, 'text')) {
      const linkElem = document.createElement('a')
      linkElem.href = slide.link
      linkElem.textContent = slide.linkText
      linkElem.className = this.getLinkClass(slide.linkStyle)
      linkElem.className += ' uk-margin-top'
      container.append(linkElem)
    }
  }

  hasSlideContent (slide) {
    return this.validateFieldData(slide.title, 'text') ||
      this.validateFieldData(slide.content) ||
      this.validateFieldData(slide.htmlContent, 'text') ||
      (this.validateFieldData(slide.link, 'text') && this.validateFieldData(slide.linkText, 'text'))
  }

  getContentPositionClass (position) {
    const baseClass = 'uk-overlay uk-overlay-primary'

    switch (position) {
      case 'top-left':
        return `${baseClass} uk-position-top-left uk-margin-small-left uk-margin-small-top`
      case 'top-center':
        return `${baseClass} uk-position-top-center uk-margin-small-top`
      case 'top-right':
        return `${baseClass} uk-position-top-right uk-margin-small-right uk-margin-small-top`
      case 'center-left':
        return `${baseClass} uk-position-center-left uk-margin-small-left`
      case 'center':
        return `${baseClass} uk-position-center`
      case 'center-right':
        return `${baseClass} uk-position-center-right uk-margin-small-right`
      case 'bottom-left':
        return `${baseClass} uk-position-bottom-left uk-margin-small-left uk-margin-small-bottom`
      case 'bottom-center':
        return `${baseClass} uk-position-bottom-center uk-margin-small-bottom`
      case 'bottom-right':
        return `${baseClass} uk-position-bottom-right uk-margin-small-right uk-margin-small-bottom`
      default:
        return `${baseClass} uk-position-bottom-center uk-margin-small-bottom`
    }
  }

  getLinkClass (style) {
    switch (style) {
      case 'button-primary':
        return 'uk-button uk-button-primary'
      case 'button-secondary':
        return 'uk-button uk-button-secondary'
      case 'button-danger':
        return 'uk-button uk-button-danger'
      case 'button-text':
        return 'uk-button uk-button-text'
      case 'link':
        return 'uk-link'
      default:
        return 'uk-button uk-button-default'
    }
  }

  addNavigation (container, sliderData, isOutside = false) {
    const navigation = sliderData.navigation

    if (!navigation || navigation === 'none') {
      return
    }

    // Add arrow navigation
    if (navigation === 'arrows' || navigation === 'both' || navigation === 'outside-arrows') {
      this.addArrowNavigation(container, sliderData, isOutside)
    }

    // Add dot navigation
    if (navigation === 'dots' || navigation === 'both') {
      this.addDotNavigation(container, sliderData)
    }
  }

  addArrowNavigation (container, sliderData, isOutside) {
    const styleClass = this.getNavigationStyleClass(sliderData.navigationStyle)

    const prevElem = document.createElement('a')
    prevElem.className = isOutside
      ? `uk-position-center-left-out uk-slidenav-previous ${styleClass}`
      : `uk-position-center-left uk-slidenav-previous ${styleClass}`
    prevElem.href = '#'
    prevElem.setAttribute('uk-slider-item', 'previous')
    prevElem.setAttribute('uk-slidenav', '')

    const nextElem = document.createElement('a')
    nextElem.className = isOutside
      ? `uk-position-center-right-out uk-slidenav-next ${styleClass}`
      : `uk-position-center-right uk-slidenav-next ${styleClass}`
    nextElem.href = '#'
    nextElem.setAttribute('uk-slider-item', 'next')
    nextElem.setAttribute('uk-slidenav', '')

    // Prevent default navigation
    prevElem.addEventListener('click', e => e.preventDefault())
    nextElem.addEventListener('click', e => e.preventDefault())

    container.append(prevElem)
    container.append(nextElem)
  }

  addDotNavigation (container, sliderData) {
    const navElem = document.createElement('ul')
    navElem.className = 'uk-slider-nav uk-dotnav uk-flex-center uk-margin'

    const styleClass = this.getNavigationStyleClass(sliderData.navigationStyle)
    if (styleClass) {
      navElem.className += ` ${styleClass}`
    }

    container.append(navElem)
  }

  getNavigationStyleClass (style) {
    switch (style) {
      case 'primary':
        return 'uk-slidenav-primary'
      case 'light':
        return 'uk-light'
      case 'dark':
        return 'uk-dark'
      default:
        return ''
    }
  }

  buildSliderAttributes (sliderData) {
    const attributes = []

    // Center slides
    if (sliderData.center) {
      attributes.push('center: true')
    }

    // Autoplay
    if (sliderData.autoplay) {
      attributes.push('autoplay: true')

      if (sliderData.autoplayInterval) {
        attributes.push(`autoplay-interval: ${sliderData.autoplayInterval}`)
      }

      if (sliderData.pauseOnHover) {
        attributes.push('pause-on-hover: true')
      }
    }

    // Infinite scrolling
    if (sliderData.infinite === false) {
      attributes.push('finite: true')
    }

    // Slide in sets
    if (sliderData.sets) {
      attributes.push('sets: true')
    }

    // Parallax
    if (sliderData.parallax) {
      attributes.push('parallax: true')
    }

    return attributes.join('; ')
  }
}
