import { postData } from '../common/utils'
import ComponentAbstract from './component-abstract'

export default class Cover extends ComponentAbstract {
  type () {
    return this.constructor.name
  }

  getData (contentType, entryId) {
    return postData('/.netlify/functions/gqlrequest', {
      dataSource: 'contentful',
      query: `query($entryId: String!) {
                ${contentType}(id: $entryId, preview: false) {
                    title
                    media {
                        title
                        description
                        url
                        contentType
                    }
                    embedCode
                    responsive
                    height
                    width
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
    let coverData
    if (liveData) {
      coverData = liveData
    } else {
      const response = await this.getData(this.templateId, this.entryId)
      coverData = response.data.cover
      this.subscribeToLiveUpdates(coverData)
    }
    let coverElem
    const containerElem = document.createElement('div')
    containerElem.id = coverData.sys.id
    containerElem.className = 'uk-cover-container'

    if (coverData.responsive && coverData.height && coverData.width) {
      containerElem.innerHTML = `<canvas width="${coverData.width}" height="${coverData.height}"></canvas>`
    }

    if (coverData.embedCode !== null) {
      containerElem.innerHTML = containerElem.innerHTML + coverData.embedCode
      coverElem = containerElem.querySelector('iframe')
      if (coverElem) this.applyLivePreviewProps(coverElem, coverData.sys.id, 'embedCode')
    } else if (coverData.media.contentType.includes('video/')) {
      coverElem = document.createElement('video')
      coverElem.src = coverData.media.url
      coverElem.setAttribute('loading', 'lazy')
      coverElem.setAttribute('loop', true)
      coverElem.setAttribute('playsinline', true)
      coverElem.setAttribute('autoplay', true)
      coverElem.setAttribute('muted', true)
      // the muted attribute only sets defaultMuted on script-created elements,
      // so set the property too or autoplay is blocked
      coverElem.muted = true
      this.applyLivePreviewProps(coverElem, coverData.sys.id, 'media')
      containerElem.append(coverElem)
    } else {
      coverElem = document.createElement('img')
      coverElem.src = coverData.media.url
      coverElem.setAttribute('loading', 'lazy')
      this.applyLivePreviewProps(coverElem, coverData.sys.id, 'media')
      containerElem.append(coverElem)
    }

    if (coverElem !== null) {
      coverElem.setAttribute('uk-cover', true)
    }

    return containerElem
  }
}
