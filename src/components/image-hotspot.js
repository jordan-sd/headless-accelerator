import { documentToHtmlString } from '@contentful/rich-text-html-renderer'
import { postData } from '../common/utils'
import ComponentAbstract from './component-abstract'

export default class ImageHotspot extends ComponentAbstract {
  type () {
    return this.constructor.name
  }

  getData (contentType, entryId) {
    return postData('/.netlify/functions/gqlrequest', {
      dataSource: 'contentful',
      query: `query($entryId: String!) {
                ${contentType}(id: $entryId, preview: false) {
                    title
                    image {
                        title
                        description
                        url
                        width
                        height
                        contentType
                    }
                    hotspotsCollection {
                        items {
                            title
                            positionX
                            positionY
                            content {
                                json
                            }
                            htmlContent
                            dropPosition
                            triggerMode
                            markerColor
                            dropWidth
                            animation
                            sys {
                                id
                            }
                        }
                    }
                    imageClass
                    containerClass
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
    let hotspotData
    if (liveData) {
      hotspotData = liveData
    } else {
      const response = await this.getData(this.templateId, this.entryId)
      hotspotData = response.data.imageHotspot
      this.subscribeToLiveUpdates(hotspotData)
    }

    // Create main container
    const containerElem = document.createElement('div')
    containerElem.id = hotspotData.sys.id
    containerElem.className = `uk-inline ${hotspotData.containerClass || ''}`.trim()

    // Add title if provided
    if (this.validateFieldData(hotspotData.title, 'text')) {
      const titleElem = document.createElement('h3')
      titleElem.className = 'uk-margin-bottom'
      titleElem.innerHTML = hotspotData.title
      this.applyLivePreviewProps(titleElem, hotspotData.sys.id, 'title')

      const wrapperElem = document.createElement('div')
      wrapperElem.append(titleElem)
      wrapperElem.append(containerElem)

      this.addImageAndHotspots(containerElem, hotspotData)
      return wrapperElem
    }

    this.addImageAndHotspots(containerElem, hotspotData)
    return containerElem
  }

  addImageAndHotspots (containerElem, hotspotData) {
    // Add main image
    if (this.validateFieldData(hotspotData.image, 'asset')) {
      this.addImage(containerElem, hotspotData.image, hotspotData.imageClass, hotspotData.sys.id)
    }

    // Add hotspots
    if (this.validateFieldData(hotspotData.hotspotsCollection.items, 'array')) {
      hotspotData.hotspotsCollection.items.forEach(hotspot => {
        this.addHotspot(containerElem, hotspot)
      })
    }
  }

  addImage (containerElem, image, imageClass = '', entryId) {
    const imgElem = document.createElement('img')
    imgElem.src = image.url
    imgElem.alt = image.description || image.title || ''
    imgElem.className = imageClass
    imgElem.setAttribute('loading', 'lazy')

    if (image.width) imgElem.width = image.width
    if (image.height) imgElem.height = image.height
    if (entryId) this.applyLivePreviewProps(imgElem, entryId, 'image')

    containerElem.append(imgElem)
  }

  addHotspot (containerElem, hotspot) {
    // Create marker
    const markerElem = document.createElement('a')
    markerElem.href = '#'
    markerElem.setAttribute('uk-marker', '')
    markerElem.className = `uk-position-absolute uk-transform-center ${this.getMarkerColorClass(hotspot.markerColor)}`

    // Position marker (convert percentage to CSS)
    markerElem.style.left = `${hotspot.positionX}%`
    markerElem.style.top = `${hotspot.positionY}%`

    // Add accessibility
    markerElem.setAttribute('aria-label', hotspot.title || 'Hotspot')

    // Create drop content
    const dropElem = document.createElement('div')
    dropElem.className = this.getDropClass(hotspot.dropWidth)

    // Build drop attributes
    const dropAttributes = this.buildDropAttributes(hotspot)
    dropElem.setAttribute('uk-drop', dropAttributes)

    // Add drop content
    this.addDropContent(dropElem, hotspot)

    // Prevent marker click from navigating
    markerElem.addEventListener('click', (e) => {
      e.preventDefault()
    })

    containerElem.append(markerElem)
    containerElem.append(dropElem)
  }

  getMarkerColorClass (color) {
    switch (color?.toLowerCase()) {
      case 'light':
        return 'uk-light'
      case 'dark':
        return 'uk-dark'
      default:
        return ''
    }
  }

  getDropClass (width) {
    const baseClass = 'uk-card uk-card-body uk-card-default uk-drop'

    switch (width?.toLowerCase()) {
      case 'small':
        return `${baseClass} uk-width-small`
      case 'medium':
        return `${baseClass} uk-width-medium`
      case 'large':
        return `${baseClass} uk-width-large`
      case 'xlarge':
        return `${baseClass} uk-width-xlarge`
      case 'auto':
        return `${baseClass} uk-width-auto`
      default:
        return `${baseClass} uk-width-medium`
    }
  }

  buildDropAttributes (hotspot) {
    const attributes = []

    // Position
    if (hotspot.dropPosition) {
      attributes.push(`pos: ${hotspot.dropPosition.toLowerCase()}`)
    } else {
      attributes.push('pos: bottom-center')
    }

    // Trigger mode
    if (hotspot.triggerMode) {
      attributes.push(`mode: ${hotspot.triggerMode.toLowerCase()}`)
    } else {
      attributes.push('mode: hover')
    }

    // Animation
    if (hotspot.animation) {
      switch (hotspot.animation.toLowerCase()) {
        case 'fade':
          attributes.push('animation: uk-animation-fade')
          break
        case 'slide':
          attributes.push('animation: slide-bottom')
          break
        case 'reveal':
          attributes.push('animation: reveal-bottom')
          break
        default:
          attributes.push('animation: uk-animation-fade')
      }
    }

    // Additional settings for better UX
    attributes.push('delay-hide: 100')
    attributes.push('offset: 15')

    return attributes.join('; ')
  }

  addDropContent (dropElem, hotspot) {
    // Add title if provided
    if (this.validateFieldData(hotspot.title, 'text')) {
      const titleElem = document.createElement('h4')
      titleElem.className = 'uk-card-title uk-margin-remove-bottom'
      titleElem.innerHTML = hotspot.title
      dropElem.append(titleElem)
    }

    // Add rich text content
    if (this.validateFieldData(hotspot.content)) {
      const contentDiv = document.createElement('div')
      contentDiv.className = 'uk-margin-small-top'
      contentDiv.innerHTML = documentToHtmlString(hotspot.content.json)
      dropElem.append(contentDiv)
    }

    // Add HTML content
    if (this.validateFieldData(hotspot.htmlContent, 'text')) {
      const htmlDiv = document.createElement('div')
      htmlDiv.className = 'uk-margin-small-top'
      htmlDiv.innerHTML = hotspot.htmlContent
      dropElem.append(htmlDiv)
    }

    // Ensure there's some content
    if (!this.validateFieldData(hotspot.content) && !this.validateFieldData(hotspot.htmlContent, 'text')) {
      const placeholderDiv = document.createElement('div')
      placeholderDiv.innerHTML = '<p>Hotspot information</p>'
      dropElem.append(placeholderDiv)
    }
  }
}
