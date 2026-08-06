import { postData } from '../common/utils'
import ComponentAbstract from './component-abstract'

export default class CustomHtml extends ComponentAbstract {
  type () {
    return this.constructor.name
  }

  getData (contentType, entryId) {
    return postData('/.netlify/functions/gqlrequest', {
      dataSource: 'contentful',
      query: `query($entryId: String!) {
                ${contentType}(id: $entryId, preview: false) {
                    title
                    html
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
    let htmlData
    if (liveData) {
      htmlData = liveData
    } else {
      const response = await this.getData(this.templateId, this.entryId)
      htmlData = response.data.customHtml
      this.subscribeToLiveUpdates(htmlData)
    }
    const htmlElem = document.createElement('div')
    htmlElem.id = htmlData.sys.id

    // Raw HTML
    if (this.validateFieldData(htmlData.html, 'text')) {
      const rawHtml = document.createElement('div')
      rawHtml.innerHTML = htmlData.html
      this.applyLivePreviewProps(rawHtml, htmlData.sys.id, 'html')
      htmlElem.append(rawHtml)
      const scripts = htmlElem.querySelectorAll('script')
      for (const script of scripts) {
        if (script.src !== '') {
          const tag = document.createElement('script')
          tag.src = script.src
          script.remove()
          document.head.append(tag)
        } else {
          // eslint-disable-next-line no-eval
          eval(script.innerHTML)
        }
      }
    }

    return htmlElem
  }
}
