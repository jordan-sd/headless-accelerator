import { documentToHtmlString } from '@contentful/rich-text-html-renderer'
import { postData, camelCase, pascalCasetoKebabCase } from '../common/utils'
import ComponentAbstract from './component-abstract'

export default class Tile extends ComponentAbstract {
  constructor (contentType, entryId) {
    super(contentType, entryId)
    this.components = {} // Cache for component classes
  }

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
                    style
                    padding
                    preserveColor
                    childComponent {
                        ... on Entry {
                            sys {
                                id
                            }
                            __typename
                        }
                    }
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
    let tileData
    if (liveData) {
      tileData = liveData
    } else {
      const response = await this.getData(this.templateId, this.entryId)
      tileData = response.data.tile
      this.subscribeToLiveUpdates(tileData)
    }

    // Create main tile container
    const tileElem = document.createElement('div')
    tileElem.id = tileData.sys.id

    // Build tile classes
    const tileClasses = this.buildTileClasses(tileData)
    tileElem.className = tileClasses.join(' ')

    // Add title if provided
    if (this.validateFieldData(tileData.title, 'text')) {
      this.addTitle(tileElem, tileData.title, tileData.sys.id)
    }

    // Add rich text content if provided
    if (this.validateFieldData(tileData.content)) {
      this.addContent(tileElem, tileData.content, tileData.sys.id)
    }

    // Add HTML content if provided
    if (this.validateFieldData(tileData.htmlContent, 'text')) {
      this.addHtmlContent(tileElem, tileData.htmlContent, tileData.sys.id)
    }

    // Add child component if provided
    if (this.validateFieldData(tileData.childComponent)) {
      await this.addChildComponent(tileElem, tileData.childComponent)
    }

    return tileElem
  }

  buildTileClasses (tileData) {
    const classes = ['uk-tile']

    // Add style modifier (default, muted, primary, secondary)
    if (this.validateFieldData(tileData.style, 'text')) {
      classes.push(`uk-tile-${tileData.style.toLowerCase()}`)
    } else {
      // Default to 'default' style if not specified
      classes.push('uk-tile-default')
    }

    // Add padding modifier
    if (this.validateFieldData(tileData.padding, 'text')) {
      const paddingValue = tileData.padding.toLowerCase()
      if (paddingValue === 'remove') {
        classes.push('uk-padding-remove')
      } else if (paddingValue !== 'default') {
        classes.push(`uk-padding-${paddingValue}`)
      }
    }

    // Add preserve color class for primary/secondary tiles
    if (tileData.preserveColor && (tileData.style === 'Primary' || tileData.style === 'Secondary')) {
      classes.push('uk-preserve-color')
    }

    return classes
  }

  addTitle (tileElem, title, entryId) {
    const titleElem = document.createElement('h3')
    titleElem.className = 'uk-tile-title'
    titleElem.innerHTML = title
    if (entryId) this.applyLivePreviewProps(titleElem, entryId, 'title')
    tileElem.append(titleElem)
  }

  addContent (tileElem, content, entryId) {
    const contentDiv = document.createElement('div')
    contentDiv.innerHTML = documentToHtmlString(content.json)
    if (entryId) this.applyLivePreviewProps(contentDiv, entryId, 'content')
    tileElem.append(contentDiv)
  }

  addHtmlContent (tileElem, htmlContent, entryId) {
    const htmlDiv = document.createElement('div')
    htmlDiv.innerHTML = htmlContent
    if (entryId) this.applyLivePreviewProps(htmlDiv, entryId, 'htmlContent')
    tileElem.append(htmlDiv)
  }

  async addChildComponent (tileElem, childComponent) {
    const componentInstance = await this.createComponentInstance(childComponent)
    if (componentInstance) {
      const frontEndComponent = await componentInstance.generateFrontEndComponent()
      if (frontEndComponent) {
        tileElem.append(frontEndComponent)
      }
    }
  }

  async createComponentInstance (component) {
    const typename = component.__typename

    if (!Object.hasOwn(this.components, typename)) {
      try {
        const componentClass = await import(`../components/${pascalCasetoKebabCase(typename)}`)
        this.components[typename] = componentClass
      } catch (error) {
        console.warn(`Component ${typename} not found:`, error)
        return null
      }
    }

    return new this.components[typename].default(camelCase(typename), component.sys.id)
  }
}
