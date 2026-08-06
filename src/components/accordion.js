import { documentToHtmlString } from '@contentful/rich-text-html-renderer'
import { postData } from '../common/utils'
import ComponentAbstract from './component-abstract'

export default class Accordion extends ComponentAbstract {
  type () {
    return this.constructor.name
  }

  getData (contentType, entryId) {
    return postData('/.netlify/functions/gqlrequest', {
      dataSource: 'contentful',
      query: `query($entryId: String!) {
                ${contentType}(id: $entryId, preview: false) {
                    title
                    itemsCollection {
                        items {
                            title
                            content {
                                json
                            }
                            htmlContent
                            openByDefault
                        }
                    }
                    allowMultiple
                    collapsible
                    animation
                    duration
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
    let accordionData
    if (liveData) {
      accordionData = liveData
    } else {
      const response = await this.getData(this.templateId, this.entryId)
      accordionData = response.data.accordion
      this.subscribeToLiveUpdates(accordionData)
    }

    // Create accordion container
    const accordionElem = document.createElement('ul')
    accordionElem.id = accordionData.sys.id
    accordionElem.className = 'uk-accordion-default'

    // Build accordion options
    const options = []
    if (accordionData.allowMultiple) options.push('multiple: true')
    if (accordionData.collapsible === false) options.push('collapsible: false')
    if (accordionData.duration && accordionData.duration !== 200) options.push(`duration: ${accordionData.duration}`)
    if (accordionData.animation === false) options.push('animation: false')

    // Set UK accordion attribute with options
    if (options.length > 0) {
      accordionElem.setAttribute('uk-accordion', options.join('; '))
    } else {
      accordionElem.setAttribute('uk-accordion', '')
    }

    // Add accordion title if provided
    if (this.validateFieldData(accordionData.title, 'text')) {
      const titleElem = document.createElement('h2')
      titleElem.className = 'uk-accordion-heading'
      titleElem.innerHTML = accordionData.title
      this.applyLivePreviewProps(titleElem, accordionData.sys.id, 'title')

      // Create wrapper div for title and accordion
      const wrapperElem = document.createElement('div')
      wrapperElem.id = accordionData.sys.id
      wrapperElem.append(titleElem)
      wrapperElem.append(accordionElem)

      // Generate accordion items
      if (this.validateFieldData(accordionData.itemsCollection.items, 'array')) {
        accordionData.itemsCollection.items.forEach((item, index) => {
          const listItem = this.createAccordionItem(item, index)
          accordionElem.append(listItem)
        })
      }

      return wrapperElem
    }

    // Generate accordion items
    if (this.validateFieldData(accordionData.itemsCollection.items, 'array')) {
      accordionData.itemsCollection.items.forEach((item, index) => {
        const listItem = this.createAccordionItem(item, index)
        accordionElem.append(listItem)
      })
    }

    return accordionElem
  }

  createAccordionItem (item, index) {
    const listItem = document.createElement('li')

    // Add uk-open class if item should be open by default
    if (item.openByDefault) {
      listItem.className = 'uk-open'
    }

    // Create accordion title
    const titleElem = document.createElement('a')
    titleElem.className = 'uk-accordion-title'
    titleElem.href = '#'
    const titleText = item.title || `Item ${index + 1}`
    titleElem.innerHTML = `${titleText} <span uk-accordion-icon></span>`

    // Create accordion content
    const contentElem = document.createElement('div')
    contentElem.className = 'uk-accordion-content'

    // Handle rich text content
    if (this.validateFieldData(item.content)) {
      const richTextDiv = document.createElement('div')
      richTextDiv.innerHTML = documentToHtmlString(item.content.json)
      contentElem.append(richTextDiv)
    }

    // Handle HTML content
    if (this.validateFieldData(item.htmlContent, 'text')) {
      const htmlDiv = document.createElement('div')
      htmlDiv.innerHTML = item.htmlContent
      contentElem.append(htmlDiv)
    }

    listItem.append(titleElem)
    listItem.append(contentElem)

    return listItem
  }
}
