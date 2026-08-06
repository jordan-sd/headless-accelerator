import { marked } from 'marked'
import { documentToHtmlString } from '@contentful/rich-text-html-renderer'
import { BLOCKS, INLINES } from '@contentful/rich-text-types'
import { postData, camelCase, pascalCasetoKebabCase } from '../common/utils'
import ComponentAbstract from './component-abstract'

export default class Article extends ComponentAbstract {
  type () {
    return this.constructor.name
  }

  getData (contentType, entryId) {
    return postData('/.netlify/functions/gqlrequest', {
      dataSource: 'contentful',
      query: `query($entryId: String!) {
                ${contentType}(id: $entryId, preview: false) {
                    title
                    author
                    leadText
                    markdown
                    richText{
                        json
                        links {
                            entries {
                                block {
                                    sys { id }
                                    __typename
                                }
                                inline {
                                    sys { id }
                                    __typename
                                }
                            }
                        }
                    }
                    rawHtml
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
    let articleData
    if (liveData) {
      articleData = liveData
    } else {
      const response = await this.getData(this.templateId, this.entryId)
      articleData = response.data.article
      this.subscribeToLiveUpdates(articleData)
    }
    const articleElem = document.createElement('article')
    articleElem.id = articleData.sys.id
    articleElem.className = 'uk-article'

    // Article Title
    if (this.validateFieldData(articleData.title, 'text')) {
      const articleTitle = document.createElement('h1')
      articleTitle.innerHTML = articleData.title
      this.applyLivePreviewProps(articleTitle, articleData.sys.id, 'title')
      articleElem.append(articleTitle)
    }

    // Article Author
    if (this.validateFieldData(articleData.author, 'text')) {
      const articleMeta = document.createElement('p')
      articleMeta.className = 'uk-article-meta'
      articleMeta.innerHTML = `Author: ${articleData.author}`
      this.applyLivePreviewProps(articleMeta, articleData.sys.id, 'author')
      articleElem.append(articleMeta)
    }

    // Article Lead
    if (this.validateFieldData(articleData.leadText, 'text')) {
      const articleLead = document.createElement('p')
      articleLead.className = 'uk-text-lead'
      articleLead.innerHTML = articleData.leadText
      this.applyLivePreviewProps(articleLead, articleData.sys.id, 'leadText')
      articleElem.append(articleLead)
    }

    // Article MarkDown
    if (this.validateFieldData(articleData.markdown, 'text')) {
      const articleMarkdown = document.createElement('div')
      articleMarkdown.innerHTML = marked.parse(articleData.markdown)
      this.applyLivePreviewProps(articleMarkdown, articleData.sys.id, 'markdown')
      articleElem.append(articleMarkdown)
    }

    // Article Rich Text
    if (this.validateFieldData(articleData.richText)) {
      const articleRichText = document.createElement('div')
      const richTextOptions = await this.buildRichTextOptions(articleData.richText.links)
      articleRichText.innerHTML = documentToHtmlString(articleData.richText.json, richTextOptions)
      this.applyLivePreviewProps(articleRichText, articleData.sys.id, 'richText')
      articleElem.append(articleRichText)
    }

    // Article Raw HTML
    if (this.validateFieldData(articleData.rawHtml, 'text')) {
      const articleRawHtml = document.createElement('div')
      articleRawHtml.innerHTML = articleData.rawHtml
      this.applyLivePreviewProps(articleRawHtml, articleData.sys.id, 'rawHtml')
      articleElem.append(articleRawHtml)
    }

    return articleElem
  }

  /**
   * Builds renderNode options for documentToHtmlString that render embedded
   * entries using their matching component class (same dynamic-import pattern
   * as page.js). Falls back to an empty string if the type cannot be resolved.
   * @param {object} links - The richText.links object from the GraphQL response.
   * @returns {object} Options object for documentToHtmlString.
   */
  async buildRichTextOptions (links) {
    // Build a map of entry id -> { __typename } from links data
    const entryMap = new Map()
    if (links?.entries?.block) {
      links.entries.block.forEach(entry => entryMap.set(entry.sys.id, entry))
    }
    if (links?.entries?.inline) {
      links.entries.inline.forEach(entry => entryMap.set(entry.sys.id, entry))
    }

    // Pre-render every embedded entry so the renderNode handler can be synchronous.
    // documentToHtmlString does not await async renderNode functions — returning a
    // Promise would produce '[object Promise]' in the output.
    const renderedMap = new Map()
    for (const [id, entry] of entryMap) {
      const typename = entry.__typename
      try {
        const componentClass = await import(`./${pascalCasetoKebabCase(typename)}`)
        const instance = new componentClass.default(camelCase(typename), id)
        const elem = await instance.generateFrontEndComponent()
        renderedMap.set(id, elem ? elem.outerHTML : '')
      } catch (error) {
        console.warn(`Entry embed: could not render component for type "${typename}":`, error)
        renderedMap.set(id, '')
      }
    }

    const renderEmbeddedEntry = (node) => {
      const entryId = node.data?.target?.sys?.id
      return renderedMap.get(entryId) ?? ''
    }

    return {
      renderNode: {
        [BLOCKS.EMBEDDED_ENTRY]: renderEmbeddedEntry,
        [INLINES.EMBEDDED_ENTRY]: renderEmbeddedEntry
      }
    }
  }
}
