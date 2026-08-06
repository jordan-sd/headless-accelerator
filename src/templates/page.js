import UIkit from 'uikit'
import { ContentfulLivePreview } from '@contentful/live-preview'
import TemplateAbstract from './template-abstract'
import { postData, camelCase, pascalCasetoKebabCase } from '../common/utils'

export default class PageTemplate extends TemplateAbstract {
  load () {
    const instance = this

    this.optimizeComponentLoading()

    postData('/.netlify/functions/gqlrequest', {
      dataSource: 'contentful',
      query: `query pageCollectionQuery($slug: String!) {
                pageCollection(where: { slug: $slug }, limit: 1, preview: false) {
                    items {
                        sys {
                            id
                        }
                        title
                        slug
                        sectionsCollection {
                            items {
                                sys {
                                    id
                                }
                                title
                                addContainer
                                style
                                size
                                removeVerticalPadding
                                backgroundImage {
                                    url
                                }
                                componentsCollection {
                                    items {
                                        ... on Entry {
                                            sys {
                                                id
                                            }
                                            __typename
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }`,
      variables: { slug: location.pathname }
    })
      .then(response => { instance.renderContent(response) })
  }

  async renderContent (response) {
    this.setLoadingState(true)
    this.removeLoadingSpinner()
    this.setupMainElement(response)

    // Initialize live preview SDK before rendering so components can subscribe during render
    ContentfulLivePreview.init({
      locale: 'en-US',
      enableLiveUpdates: true,
      enableInspectorMode: true
    })

    // Use optimized rendering strategy
    await this.renderSections(response.data.pageCollection.items[0].sectionsCollection.items)

    this.setLoadingState(false)
  }

  removeLoadingSpinner () {
    if (document.querySelector('#loading')) {
      document.querySelector('#loading').remove()
    }
  }

  setupMainElement (response) {
    const mainElement = document.querySelector('main')
    const pageId = response.data.pageCollection.items[0].sys.id
    mainElement.id = pageId
    mainElement.dataset.contentfulEntryId = pageId
    mainElement.dataset.contentfulFieldId = 'sections'
  }

  async renderSections (sections) {
    const mainElement = document.querySelector('main')
    const fragment = document.createDocumentFragment()

    // Build all sections and components in memory
    for (const item of sections) {
      const sectionElem = this.createSectionElement(item)
      const parentElem = this.setupSectionContainer(sectionElem, item)
      await this.renderComponents(item.componentsCollection.items, parentElem)
      fragment.append(sectionElem)
    }

    // Single DOM append and UIkit update
    mainElement.append(fragment)
    UIkit.update(document.body, 'update')
  }

  // Alternative: Parallel component loading for maximum speed
  async renderSectionsParallel (sections) {
    const mainElement = document.querySelector('main')
    const fragment = document.createDocumentFragment()

    // Create all sections first
    const sectionElements = sections.map(item => {
      const sectionElem = this.createSectionElement(item)
      const parentElem = this.setupSectionContainer(sectionElem, item)
      return { sectionElem, parentElem, components: item.componentsCollection.items }
    })

    // Load all component data in parallel
    const componentPromises = sectionElements.map(async ({ sectionElem, parentElem, components }) => {
      await this.renderComponents(components, parentElem)
      return sectionElem
    })

    // Wait for all components to be ready
    const completedSections = await Promise.all(componentPromises)

    // Batch append to DOM
    completedSections.forEach(section => fragment.append(section))
    mainElement.append(fragment)

    // Single UIkit update
    UIkit.update(document.body, 'update')
  }

  // Strategy 3: Progressive loading for very large pages
  async renderSectionsProgressive (sections) {
    const mainElement = document.querySelector('main')
    const fragment = document.createDocumentFragment()

    // Render above-the-fold content immediately
    const aboveTheFold = sections.slice(0, 2) // First 2 sections
    const belowTheFold = sections.slice(2)

    // Load critical sections first
    for (const item of aboveTheFold) {
      const sectionElem = this.createSectionElement(item)
      const parentElem = this.setupSectionContainer(sectionElem, item)
      await this.renderComponents(item.componentsCollection.items, parentElem)
      fragment.append(sectionElem)
    }

    // Create placeholder sections for below-the-fold content
    const placeholders = belowTheFold.map(item => {
      const placeholder = document.createElement('section')
      placeholder.id = `placeholder-${item.sys.id}`
      placeholder.className = 'uk-section loading-placeholder'
      placeholder.style.minHeight = '200px' // Prevent layout shift
      placeholder.dataset.sectionData = JSON.stringify(item)
      return placeholder
    })

    placeholders.forEach(placeholder => fragment.append(placeholder))
    mainElement.append(fragment)

    // Initial UIkit update for above-the-fold
    UIkit.update(document.body, 'update')

    // Setup intersection observer for lazy loading
    this.setupLazyLoading()
  }

  setupLazyLoading () {
    const observer = new IntersectionObserver(async (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          const placeholder = entry.target
          const sectionData = JSON.parse(placeholder.dataset.sectionData)

          // Create real section
          const sectionElem = this.createSectionElement(sectionData)
          const parentElem = this.setupSectionContainer(sectionElem, sectionData)
          await this.renderComponents(sectionData.componentsCollection.items, parentElem)

          // Replace placeholder
          placeholder.replaceWith(sectionElem)
          observer.unobserve(placeholder)

          // Update UIkit for new content
          UIkit.update(sectionElem, 'update')
        }
      }
    }, {
      rootMargin: '100px' // Start loading 100px before visible
    })

    // Observe all placeholders
    document.querySelectorAll('.loading-placeholder').forEach(placeholder => {
      observer.observe(placeholder)
    })
  }

  createSectionElement (item) {
    const sectionElem = document.createElement('section')
    sectionElem.id = item.sys.id
    sectionElem.dataset.contentfulEntryId = item.sys.id
    sectionElem.dataset.contentfulFieldId = 'components'
    sectionElem.className = `uk-section uk-section-${item.style.toLowerCase()}`

    this.applySectionStyles(sectionElem, item)

    return sectionElem
  }

  applySectionStyles (sectionElem, item) {
    if (item.size && !item.removeVerticalPadding) {
      sectionElem.classList.add(`uk-section-${item.size.toLowerCase()}`)
    }
    if (item.removeVerticalPadding) {
      sectionElem.classList.add('uk-padding-remove-vertical')
    }
    if (item.backgroundImage !== null) {
      sectionElem.classList.add('uk-background-cover')
      sectionElem.style.backgroundImage = `url(${item.backgroundImage.url})`
    }
  }

  setupSectionContainer (sectionElem, item) {
    if (item.addContainer) {
      sectionElem.innerHTML = '<div class="uk-container"></div>'
      return sectionElem.querySelector('div.uk-container')
    }
    return sectionElem
  }

  async renderComponents (components, parentElem) {
    // Create component instances in parallel
    const componentPromises = components.map(component => this.createComponentInstance(component))
    const componentInstances = await Promise.all(componentPromises)

    // Generate frontend components in parallel
    const frontEndPromises = componentInstances.map(instance =>
      instance ? instance.generateFrontEndComponent() : null
    )
    const frontEndComponents = await Promise.all(frontEndPromises)

    // Batch append all components
    const fragment = document.createDocumentFragment()
    frontEndComponents.forEach(component => {
      if (component) fragment.append(component)
    })
    parentElem.append(fragment)
  }

  async renderComponent (component, parentElem) {
    const componentInstance = await this.createComponentInstance(component)
    if (componentInstance) {
      const frontEndComponent = await componentInstance.generateFrontEndComponent()
      if (frontEndComponent) {
        parentElem.append(frontEndComponent)
      }
    }
  }

  // Additional performance optimizations
  optimizeComponentLoading () {
    // Preload critical component modules
    const criticalComponents = ['article', 'card', 'cover']
    criticalComponents.forEach(component => {
      import(`../components/${component}.js`).catch(() => {
        // Silently fail for missing components
      })
    })
  }

  // Enhanced createComponentInstance with caching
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

  // Add loading state management
  setLoadingState (isLoading) {
    document.body.classList.toggle('page-loading', isLoading)
    if (isLoading) {
      document.body.style.cursor = 'wait'
    } else {
      document.body.style.cursor = ''
    }
  }
}
