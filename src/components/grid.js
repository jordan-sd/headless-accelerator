import { postData, camelCase, pascalCasetoKebabCase } from '../common/utils'
import ComponentAbstract from './component-abstract'

export default class Grid extends ComponentAbstract {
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
                    itemsCollection {
                        items {
                            ... on Entry {
                                sys {
                                    id
                                }
                                __typename
                            }
                        }
                    }
                    gapSize
                    widthDefault
                    widthSmall
                    widthMedium
                    widthLarge
                    widthXLarge
                    matchHeight
                    divider
                    textAlign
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
    let gridData
    if (liveData) {
      gridData = liveData
    } else {
      const response = await this.getData(this.templateId, this.entryId)
      gridData = response.data.grid
      this.subscribeToLiveUpdates(gridData)
    }

    // Create grid container
    const gridElem = document.createElement('div')
    gridElem.id = gridData.sys.id

    // Build grid classes
    const gridClasses = this.buildGridClasses(gridData)
    gridElem.className = gridClasses.join(' ')

    // Set uk-grid attribute
    gridElem.setAttribute('uk-grid', '')

    // Add title if provided
    let containerElem = gridElem
    if (this.validateFieldData(gridData.title, 'text')) {
      const wrapperElem = document.createElement('div')
      wrapperElem.id = gridData.sys.id

      const titleElem = document.createElement('h2')
      titleElem.className = 'uk-heading-small'
      titleElem.innerHTML = gridData.title
      this.applyLivePreviewProps(titleElem, gridData.sys.id, 'title')

      wrapperElem.append(titleElem)
      wrapperElem.append(gridElem)
      containerElem = wrapperElem
    }

    // Render grid items
    if (this.validateFieldData(gridData.itemsCollection.items, 'array')) {
      await this.renderGridItems(gridData.itemsCollection.items, gridElem)
    }

    return containerElem
  }

  buildGridClasses (gridData) {
    const classes = []

    // Add gap size class
    if (gridData.gapSize && gridData.gapSize !== 'Default') {
      classes.push(`uk-grid-${gridData.gapSize.toLowerCase()}`)
    }

    // Add width classes for each breakpoint
    const widthClasses = this.buildWidthClasses(gridData)
    if (widthClasses.length > 0) {
      classes.push(...widthClasses)
    }

    // Add match height
    if (gridData.matchHeight) {
      classes.push('uk-grid-match')
    }

    // Add divider
    if (gridData.divider) {
      classes.push('uk-grid-divider')
    }

    // Add text alignment
    if (gridData.textAlign) {
      classes.push(`uk-text-${gridData.textAlign.toLowerCase()}`)
    }

    return classes
  }

  buildWidthClasses (gridData) {
    const widthClasses = []

    // Map of field names to breakpoint suffixes
    const breakpoints = [
      { field: 'widthDefault', suffix: '' },
      { field: 'widthSmall', suffix: '@s' },
      { field: 'widthMedium', suffix: '@m' },
      { field: 'widthLarge', suffix: '@l' },
      { field: 'widthXLarge', suffix: '@xl' }
    ]

    breakpoints.forEach(({ field, suffix }) => {
      if (this.validateFieldData(gridData[field], 'text')) {
        const width = gridData[field].toLowerCase()
        widthClasses.push(`uk-child-width-${width}${suffix}`)
      }
    })

    return widthClasses
  }

  async renderGridItems (items, gridElem) {
    // Create all grid items in parallel
    const itemPromises = items.map(item => this.createGridItem(item))
    const gridItems = await Promise.all(itemPromises)

    // Append all items to grid
    const fragment = document.createDocumentFragment()
    gridItems.forEach(item => {
      if (item) fragment.append(item)
    })
    gridElem.append(fragment)
  }

  async createGridItem (item) {
    // Create wrapper div for grid item
    const itemWrapper = document.createElement('div')

    // Create component instance
    const componentInstance = await this.createComponentInstance(item)
    if (componentInstance) {
      const frontEndComponent = await componentInstance.generateFrontEndComponent()
      if (frontEndComponent) {
        itemWrapper.append(frontEndComponent)
      }
    }

    return itemWrapper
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
