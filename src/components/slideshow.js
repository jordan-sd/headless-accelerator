import { documentToHtmlString } from '@contentful/rich-text-html-renderer'
import { postData } from '../common/utils'
import ComponentAbstract from './component-abstract'

export default class Slideshow extends ComponentAbstract {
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
                            backgroundImage {
                                title
                                description
                                url
                                width
                                height
                                contentType
                            }
                            backgroundVideo {
                                title
                                description
                                url
                                contentType
                            }
                            backgroundVideoUrl
                            contentPosition
                            contentSize
                            overlayStyle
                            kenBurnsEffect
                            kenBurnsDirection
                            kenBurnsOrigin
                            parallaxEffects
                            transitionEffects
                            link
                            linkText
                            linkStyle
                            slideClass
                            sys {
                                id
                            }
                        }
                    }
                    animation
                    autoplay
                    autoplayInterval
                    pauseOnHover
                    infinite
                    draggable
                    ratio
                    minHeight
                    maxHeight
                    viewportHeight
                    viewportMinHeight
                    navigation
                    navigationPosition
                    navigationStyle
                    parallax
                    parallaxStart
                    parallaxEnd
                    easing
                    velocity
                    startIndex
                    containerClass
                    slideshowClass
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
    let slideshowData
    if (liveData) {
      slideshowData = liveData
    } else {
      const response = await this.getData(this.templateId, this.entryId)
      slideshowData = response.data.slideshow
      this.subscribeToLiveUpdates(slideshowData)
    }

    // Create main container
    const containerElem = document.createElement('div')
    containerElem.id = slideshowData.sys.id
    containerElem.className = slideshowData.containerClass || ''

    // Add title if provided
    if (this.validateFieldData(slideshowData.title, 'text')) {
      const titleElem = document.createElement('h3')
      titleElem.className = 'uk-margin-bottom'
      titleElem.innerHTML = slideshowData.title
      this.applyLivePreviewProps(titleElem, slideshowData.sys.id, 'title')

      const wrapperElem = document.createElement('div')
      wrapperElem.append(titleElem)
      wrapperElem.append(containerElem)

      this.addSlideshow(containerElem, slideshowData)
      return wrapperElem
    }

    this.addSlideshow(containerElem, slideshowData)
    return containerElem
  }

  addSlideshow (containerElem, slideshowData) {
    // Create slideshow element
    const slideshowElem = document.createElement('div')
    slideshowElem.className = slideshowData.slideshowClass || ''

    // Build slideshow attributes
    const slideshowAttributes = this.buildSlideshowAttributes(slideshowData)
    slideshowElem.setAttribute('uk-slideshow', slideshowAttributes)

    // Create slideshow items container
    const itemsContainer = document.createElement('ul')
    itemsContainer.className = 'uk-slideshow-items'

    // Add viewport height if enabled
    if (slideshowData.viewportHeight) {
      const heightValue = slideshowData.viewportMinHeight
        ? `min: ${slideshowData.viewportMinHeight}`
        : 'min: 300'
      itemsContainer.setAttribute('uk-height-viewport', heightValue)
    } else if (slideshowData.ratio && slideshowData.ratio !== 'false') {
      // If no viewport height but ratio is set, use ratio attribute
      itemsContainer.setAttribute('uk-height-match', 'target: > li > *')
    } else {
      // Set inline styles for min/max height or use default
      const styles = []
      if (slideshowData.minHeight) {
        styles.push(`min-height: ${slideshowData.minHeight}px`)
      } else {
        styles.push('min-height: 400px') // Default fallback
      }
      if (slideshowData.maxHeight) {
        styles.push(`max-height: ${slideshowData.maxHeight}px`)
      }
      itemsContainer.style.cssText = styles.join('; ')
    }

    // Add slides
    if (this.validateFieldData(slideshowData.slidesCollection.items, 'array')) {
      slideshowData.slidesCollection.items.forEach(slide => {
        this.addSlide(itemsContainer, slide)
      })
    }

    slideshowElem.append(itemsContainer)

    // Add navigation
    this.addNavigation(slideshowElem, slideshowData)

    containerElem.append(slideshowElem)
  }

  addSlide (itemsContainer, slide) {
    const slideElem = document.createElement('li')
    slideElem.className = slide.slideClass || ''

    // Add background media
    this.addBackgroundMedia(slideElem, slide)

    // Add content overlay if there's content
    if (this.hasSlideContent(slide)) {
      this.addContentOverlay(slideElem, slide)
    }

    itemsContainer.append(slideElem)
  }

  addBackgroundMedia (slideElem, slide) {
    // Check for background video first
    if (this.validateFieldData(slide.backgroundVideo, 'asset') ||
      this.validateFieldData(slide.backgroundVideoUrl, 'text')) {
      this.addBackgroundVideo(slideElem, slide)
    } else if (this.validateFieldData(slide.backgroundImage, 'asset')) {
      this.addBackgroundImage(slideElem, slide)
    }
  }

  addBackgroundImage (slideElem, slide) {
    let imageContainer = slideElem

    // Create Ken Burns container if effect is enabled
    if (slide.kenBurnsEffect) {
      const kenBurnsContainer = document.createElement('div')
      const kenBurnsClasses = ['uk-position-cover', 'uk-animation-kenburns']

      if (slide.kenBurnsDirection === 'reverse') {
        kenBurnsClasses.push('uk-animation-reverse')
      }

      if (slide.kenBurnsOrigin) {
        kenBurnsClasses.push(`uk-transform-origin-${slide.kenBurnsOrigin.replace(':', '-')}`)
      }

      kenBurnsContainer.className = kenBurnsClasses.join(' ')
      slideElem.append(kenBurnsContainer)
      imageContainer = kenBurnsContainer
    }

    const imgElem = document.createElement('img')
    imgElem.src = slide.backgroundImage.url
    imgElem.alt = slide.backgroundImage.description || slide.backgroundImage.title || ''
    imgElem.setAttribute('uk-cover', '')
    imgElem.setAttribute('loading', 'lazy')

    if (slide.backgroundImage.width) imgElem.width = slide.backgroundImage.width
    if (slide.backgroundImage.height) imgElem.height = slide.backgroundImage.height

    imageContainer.append(imgElem)
  }

  addBackgroundVideo (slideElem, slide) {
    if (slide.backgroundVideoUrl) {
      // External video (YouTube, Vimeo, etc.)
      const iframeElem = document.createElement('iframe')
      iframeElem.src = slide.backgroundVideoUrl
      iframeElem.setAttribute('uk-cover', '')
      iframeElem.setAttribute('allowfullscreen', '')
      iframeElem.setAttribute('uk-responsive', '')
      slideElem.append(iframeElem)
    } else if (slide.backgroundVideo) {
      // Direct video file
      const videoElem = document.createElement('video')
      videoElem.src = slide.backgroundVideo.url
      videoElem.setAttribute('autoplay', '')
      videoElem.setAttribute('loop', '')
      videoElem.setAttribute('muted', '')
      videoElem.setAttribute('playsinline', '')
      videoElem.setAttribute('uk-cover', '')
      slideElem.append(videoElem)
    }
  }

  addContentOverlay (slideElem, slide) {
    const overlayElem = document.createElement('div')
    overlayElem.className = this.getContentPositionClass(slide.contentPosition, slide.contentSize)

    // Add overlay styling
    if (slide.overlayStyle && slide.overlayStyle !== 'none') {
      overlayElem.className += ` ${this.getOverlayStyleClass(slide.overlayStyle)}`
    }

    // Add parallax effects if specified
    if (slide.parallaxEffects) {
      const contentWrapper = document.createElement('div')
      contentWrapper.setAttribute('uk-slideshow-parallax', slide.parallaxEffects)
      this.addSlideContent(contentWrapper, slide)
      overlayElem.append(contentWrapper)
    } else {
      this.addSlideContent(overlayElem, slide)
    }

    // Add transition effects
    if (slide.transitionEffects && slide.transitionEffects !== 'none') {
      overlayElem.className += ` uk-transition-${slide.transitionEffects}`
    }

    slideElem.append(overlayElem)
  }

  addSlideContent (container, slide) {
    // Add title
    if (this.validateFieldData(slide.title, 'text')) {
      const titleElem = document.createElement('h2')
      titleElem.className = 'uk-margin-remove'
      titleElem.innerHTML = slide.title
      container.append(titleElem)
    }

    // Add rich text content
    if (this.validateFieldData(slide.content)) {
      const contentDiv = document.createElement('div')
      contentDiv.className = 'uk-margin-small-top'
      contentDiv.innerHTML = documentToHtmlString(slide.content.json)
      container.append(contentDiv)
    }

    // Add HTML content
    if (this.validateFieldData(slide.htmlContent, 'text')) {
      const htmlDiv = document.createElement('div')
      htmlDiv.className = 'uk-margin-small-top'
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

  getContentPositionClass (position, size) {
    const baseClasses = []

    // Position classes
    switch (position) {
      case 'top-left':
        baseClasses.push('uk-position-top-left')
        break
      case 'top-center':
        baseClasses.push('uk-position-top-center')
        break
      case 'top-right':
        baseClasses.push('uk-position-top-right')
        break
      case 'center-left':
        baseClasses.push('uk-position-center-left')
        break
      case 'center':
        baseClasses.push('uk-position-center')
        break
      case 'center-right':
        baseClasses.push('uk-position-center-right')
        break
      case 'bottom-left':
        baseClasses.push('uk-position-bottom-left')
        break
      case 'bottom-center':
        baseClasses.push('uk-position-bottom-center')
        break
      case 'bottom-right':
        baseClasses.push('uk-position-bottom-right')
        break
      default:
        baseClasses.push('uk-position-center')
    }

    // Size classes
    switch (size) {
      case 'small':
        baseClasses.push('uk-position-small')
        break
      case 'medium':
        baseClasses.push('uk-position-medium')
        break
      case 'large':
        baseClasses.push('uk-position-large')
        break
      case 'xlarge':
        baseClasses.push('uk-position-xlarge')
        break
      default:
        baseClasses.push('uk-position-small')
    }

    return baseClasses.join(' ')
  }

  getOverlayStyleClass (style) {
    switch (style) {
      case 'light':
        return 'uk-light'
      case 'dark':
        return 'uk-dark'
      case 'primary':
        return 'uk-light'
      case 'secondary':
        return 'uk-dark'
      case 'overlay-default':
        return 'uk-overlay uk-overlay-default'
      case 'overlay-primary':
        return 'uk-overlay uk-overlay-primary'
      default:
        return ''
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

  addNavigation (slideshowElem, slideshowData) {
    const navigation = slideshowData.navigation

    if (!navigation || navigation === 'none') {
      return
    }

    // Add arrow navigation
    if (navigation === 'arrows' || navigation === 'both') {
      this.addArrowNavigation(slideshowElem, slideshowData)
    }

    // Add dot navigation
    if (navigation === 'dots' || navigation === 'both') {
      this.addDotNavigation(slideshowElem, slideshowData)
    }

    // Add thumbnail navigation
    if (navigation === 'thumbnails') {
      this.addThumbnailNavigation(slideshowElem, slideshowData)
    }
  }

  addArrowNavigation (slideshowElem, slideshowData) {
    const styleClass = this.getNavigationStyleClass(slideshowData.navigationStyle)
    const positionClass = this.getNavigationPositionClass(slideshowData.navigationPosition)

    const prevElem = document.createElement('a')
    prevElem.className = `uk-slidenav-previous ${styleClass} ${positionClass.prev}`
    prevElem.href = '#'
    prevElem.setAttribute('uk-slideshow-item', 'previous')
    prevElem.setAttribute('uk-slidenav', '')

    const nextElem = document.createElement('a')
    nextElem.className = `uk-slidenav-next ${styleClass} ${positionClass.next}`
    nextElem.href = '#'
    nextElem.setAttribute('uk-slideshow-item', 'next')
    nextElem.setAttribute('uk-slidenav', '')

    // Prevent default navigation
    prevElem.addEventListener('click', e => e.preventDefault())
    nextElem.addEventListener('click', e => e.preventDefault())

    slideshowElem.append(prevElem)
    slideshowElem.append(nextElem)
  }

  addDotNavigation (slideshowElem, slideshowData) {
    const navElem = document.createElement('ul')
    navElem.className = 'uk-slideshow-nav uk-dotnav uk-flex-center'

    const styleClass = this.getNavigationStyleClass(slideshowData.navigationStyle)
    if (styleClass) {
      navElem.className += ` ${styleClass}`
    }

    // Position the navigation
    if (slideshowData.navigationPosition === 'bottom') {
      navElem.className += ' uk-position-bottom-center uk-position-small'
    } else {
      navElem.className += ' uk-margin'
    }

    slideshowElem.append(navElem)
  }

  addThumbnailNavigation (slideshowElem, slideshowData) {
    // For thumbnail navigation, we'd need to implement a custom solution
    // For now, fall back to dot navigation
    this.addDotNavigation(slideshowElem, slideshowData)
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

  getNavigationPositionClass (position) {
    switch (position) {
      case 'outside':
        return {
          prev: 'uk-position-center-left-out',
          next: 'uk-position-center-right-out'
        }
      case 'bottom':
        return {
          prev: 'uk-position-bottom-left uk-position-small',
          next: 'uk-position-bottom-right uk-position-small'
        }
      default: // inside
        return {
          prev: 'uk-position-center-left uk-position-small',
          next: 'uk-position-center-right uk-position-small'
        }
    }
  }

  buildSlideshowAttributes (slideshowData) {
    const attributes = []

    this.addAnimationAttributes(attributes, slideshowData)
    this.addAutoplayAttributes(attributes, slideshowData)
    this.addBehaviorAttributes(attributes, slideshowData)
    this.addSizeAttributes(attributes, slideshowData)
    this.addParallaxAttributes(attributes, slideshowData)
    this.addTimingAttributes(attributes, slideshowData)

    return attributes.join('; ')
  }

  addAnimationAttributes (attributes, slideshowData) {
    if (slideshowData.animation) {
      attributes.push(`animation: ${slideshowData.animation}`)
    }
  }

  addAutoplayAttributes (attributes, slideshowData) {
    if (slideshowData.autoplay) {
      attributes.push('autoplay: true')

      if (slideshowData.autoplayInterval) {
        attributes.push(`autoplay-interval: ${slideshowData.autoplayInterval}`)
      }

      if (slideshowData.pauseOnHover) {
        attributes.push('pause-on-hover: true')
      }
    }
  }

  addBehaviorAttributes (attributes, slideshowData) {
    if (slideshowData.infinite === false) {
      attributes.push('finite: true')
    }

    if (slideshowData.draggable === false) {
      attributes.push('draggable: false')
    }

    if (slideshowData.startIndex) {
      attributes.push(`index: ${slideshowData.startIndex}`)
    }
  }

  addSizeAttributes (attributes, slideshowData) {
    if (slideshowData.ratio) {
      if (slideshowData.ratio === 'false') {
        attributes.push('ratio: false')
      } else {
        attributes.push(`ratio: ${slideshowData.ratio}`)
      }
    }

    if (slideshowData.minHeight) {
      attributes.push(`min-height: ${slideshowData.minHeight}`)
    }

    if (slideshowData.maxHeight) {
      attributes.push(`max-height: ${slideshowData.maxHeight}`)
    }
  }

  addParallaxAttributes (attributes, slideshowData) {
    if (slideshowData.parallax) {
      attributes.push('parallax: true')

      if (slideshowData.parallaxStart) {
        attributes.push(`parallax-start: ${slideshowData.parallaxStart}`)
      }

      if (slideshowData.parallaxEnd) {
        attributes.push(`parallax-end: ${slideshowData.parallaxEnd}`)
      }
    }
  }

  addTimingAttributes (attributes, slideshowData) {
    if (slideshowData.easing) {
      attributes.push(`easing: ${slideshowData.easing}`)
    }

    if (slideshowData.velocity) {
      attributes.push(`velocity: ${slideshowData.velocity}`)
    }
  }
}
