import { ContentfulLivePreview } from '@contentful/live-preview'

export default class ComponentAbstract {
  constructor (contentType, entryId) {
    this.templateId = contentType
    this.entryId = entryId
    this.fieldData = null
  }

  type () {
    return this.constructor.name
  }

  validateFieldData (field, type) {
    let returnVal = false
    switch (type) {
      case 'text': {
        returnVal = typeof field !== 'undefined' && field !== null
        break
      }
      case 'array': {
        returnVal = typeof field !== 'undefined' && field !== null && field.length > 0
        break
      }
      case 'asset': {
        if (typeof field !== 'undefined' && field !== null) {
          returnVal = typeof field.url !== 'undefined' && field.url !== null
        }
        break
      }
      default: {
        returnVal = typeof field !== 'undefined' && field !== null
      }
    }

    return returnVal
  }

  /**
   * Subscribe to live updates from the Contentful editor.
   * Registers a callback that re-renders this component in-place when fields change.
   * @param {object} data - The original Contentful entry data for this component.
   * @returns {function} Unsubscribe function.
   */
  subscribeToLiveUpdates (data) {
    return ContentfulLivePreview.subscribe({
      data,
      locale: 'en-US',
      callback: (updatedData) => this.rerenderInPlace(updatedData)
    })
  }

  /**
   * Applies Contentful inspector mode data attributes to a DOM element.
   * Enables click-to-edit highlighting in the Contentful Live Preview sidebar.
   * @param {HTMLElement} element - The DOM element to tag.
   * @param {string} entryId    - The Contentful entry sys.id.
   * @param {string} fieldId    - The Contentful field ID (e.g. 'title', 'content').
   */
  applyLivePreviewProps (element, entryId, fieldId) {
    const props = ContentfulLivePreview.getProps({ entryId, fieldId, locale: 'en-US' })
    Object.entries(props).forEach(([attr, val]) => element.setAttribute(attr, val))
  }

  /**
   * Re-renders this component in-place using updated data from the live preview SDK.
   * @param {object} updatedData - Patched entry data from the Contentful live preview callback.
   */
  async rerenderInPlace (updatedData) {
    const existingElem = document.getElementById(this.entryId)
    if (!existingElem) return
    const newElem = await this.generateFrontEndComponent(updatedData)
    if (newElem) existingElem.replaceWith(newElem)
  }

  generateFrontEndComponent () {
    return this
  }
}
