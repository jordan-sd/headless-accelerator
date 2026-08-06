import { documentToHtmlString } from '@contentful/rich-text-html-renderer'
import { postData } from '../common/utils'
import ComponentAbstract from './component-abstract'

export default class Card extends ComponentAbstract {
  type () {
    return this.constructor.name
  }

  getData (contentType, entryId) {
    return postData('/.netlify/functions/gqlrequest', {
      dataSource: 'contentful',
      query: `query($entryId: String!) {
                ${contentType}(id: $entryId, preview: false) {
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
                    style
                    size
                    hover
                    badge
                    headerTitle
                    footerContent
                    link
                    linkText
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
    let cardData
    if (liveData) {
      cardData = liveData
    } else {
      const response = await this.getData(this.templateId, this.entryId)
      cardData = response.data.card
      this.subscribeToLiveUpdates(cardData)
    }

    // Create main card container
    const cardElem = document.createElement('div')
    cardElem.id = cardData.sys.id

    // Build card classes
    const cardClasses = ['uk-card']

    // Add style modifier
    if (cardData.style) {
      cardClasses.push(`uk-card-${cardData.style.toLowerCase()}`)
    } else {
      cardClasses.push('uk-card-default')
    }

    // Add size modifier
    if (cardData.size) {
      cardClasses.push(`uk-card-${cardData.size.toLowerCase()}`)
    }

    // Add hover effect
    if (cardData.hover) {
      cardClasses.push('uk-card-hover')
    }

    cardElem.className = cardClasses.join(' ')

    // Wrap in link if specified
    let containerElem = cardElem
    if (this.validateFieldData(cardData.link, 'text')) {
      const linkElem = document.createElement('a')
      linkElem.href = cardData.link
      linkElem.append(cardElem)
      containerElem = linkElem
    }

    // Add image if provided
    if (this.validateFieldData(cardData.image, 'asset')) {
      this.addImage(cardElem, cardData.image, cardData.imagePosition, cardData.sys.id)
    }

    // Add header if provided
    if (this.validateFieldData(cardData.headerTitle, 'text')) {
      this.addHeader(cardElem, cardData.headerTitle, cardData.sys.id)
    }

    // Add badge if provided
    if (this.validateFieldData(cardData.badge, 'text')) {
      this.addBadge(cardElem, cardData.badge, cardData.sys.id)
    }

    // Add card body
    this.addBody(cardElem, cardData, containerElem)

    // Add footer if provided
    if (this.validateFieldData(cardData.footerContent, 'text')) {
      this.addFooter(cardElem, cardData.footerContent, cardData.sys.id)
    }

    return containerElem
  }

  addImage (cardElem, image, position = 'top', entryId) {
    const mediaDiv = document.createElement('div')
    mediaDiv.className = `uk-card-media-${position.toLowerCase()}`

    const imgElem = document.createElement('img')
    imgElem.src = image.url
    imgElem.alt = image.description || image.title || ''
    imgElem.setAttribute('loading', 'lazy')

    if (image.width) imgElem.width = image.width
    if (image.height) imgElem.height = image.height
    if (entryId) this.applyLivePreviewProps(imgElem, entryId, 'image')

    mediaDiv.append(imgElem)

    // Insert at appropriate position based on imagePosition
    if (position.toLowerCase() === 'top') {
      cardElem.prepend(mediaDiv)
    } else {
      cardElem.append(mediaDiv)
    }
  }

  addHeader (cardElem, headerTitle, entryId) {
    const headerDiv = document.createElement('div')
    headerDiv.className = 'uk-card-header'

    const titleElem = document.createElement('h3')
    titleElem.className = 'uk-card-title'
    titleElem.innerHTML = headerTitle
    if (entryId) this.applyLivePreviewProps(titleElem, entryId, 'headerTitle')

    headerDiv.append(titleElem)
    cardElem.append(headerDiv)
  }

  addBadge (cardElem, badgeText, entryId) {
    const badgeDiv = document.createElement('div')
    badgeDiv.className = 'uk-card-badge uk-label'
    badgeDiv.innerHTML = badgeText
    if (entryId) this.applyLivePreviewProps(badgeDiv, entryId, 'badge')

    cardElem.append(badgeDiv)
  }

  addBody (cardElem, cardData, containerElem) {
    const bodyDiv = document.createElement('div')
    bodyDiv.className = 'uk-card-body'

    // Add title if provided and not using header
    if (this.validateFieldData(cardData.title, 'text') && !this.validateFieldData(cardData.headerTitle, 'text')) {
      const titleElem = document.createElement('h3')
      titleElem.className = 'uk-card-title'
      titleElem.innerHTML = cardData.title
      this.applyLivePreviewProps(titleElem, cardData.sys.id, 'title')
      bodyDiv.append(titleElem)
    }

    // Add rich text content
    if (this.validateFieldData(cardData.content)) {
      const contentDiv = document.createElement('div')
      contentDiv.innerHTML = documentToHtmlString(cardData.content.json)
      this.applyLivePreviewProps(contentDiv, cardData.sys.id, 'content')
      bodyDiv.append(contentDiv)
    }

    // Add HTML content
    if (this.validateFieldData(cardData.htmlContent, 'text')) {
      const htmlDiv = document.createElement('div')
      htmlDiv.innerHTML = cardData.htmlContent
      this.applyLivePreviewProps(htmlDiv, cardData.sys.id, 'htmlContent')
      bodyDiv.append(htmlDiv)
    }

    // Add link button if provided and not wrapping entire card
    if (this.validateFieldData(cardData.linkText, 'text') && this.validateFieldData(cardData.link, 'text') && containerElem === cardElem) {
      const linkElem = document.createElement('a')
      linkElem.href = cardData.link
      linkElem.className = 'uk-button uk-button-text'
      linkElem.innerHTML = cardData.linkText
      bodyDiv.append(linkElem)
    }

    cardElem.append(bodyDiv)
  }

  addFooter (cardElem, footerContent, entryId) {
    const footerDiv = document.createElement('div')
    footerDiv.className = 'uk-card-footer'
    footerDiv.innerHTML = footerContent
    if (entryId) this.applyLivePreviewProps(footerDiv, entryId, 'footerContent')

    cardElem.append(footerDiv)
  }
}
