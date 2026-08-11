/* eslint-disable no-undef */

function renderHead (pageItem, settings) {
  const title = (pageItem && pageItem.seoTitle) || settings.defaultSeoTitle || 'Document'
  const description = (pageItem && pageItem.seoDescription) || settings.defaultSeoDescription || ''
  const customStyles = settings.customStyles ? `<style>${settings.customStyles}</style>` : ''

  return `
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="algolia-site-verification" content="DCB6F61F6CDE4E2F" />
    <title>${title}</title>
    <meta name="description" content="${description}">
    <link rel="icon" href="/favicon.ico" type="image/x-icon">
    <link rel="apple-touch-icon" href="/apple-icon.png">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Lato:wght@400;700&family=PT+Serif:wght@700&display=swap">
    <style>
      body:not(.loaded) { visibility: hidden; }
    </style>
    ${customStyles}
  `
}

function renderHeader (settings) {
  const alignment = settings.headerAlignment || 'left'
  const isSticky = settings.headerSticky !== false
  const hoverMode = settings.headerDropdownHover !== false
  const animation = settings.headerDropdownAnimation || 'uk-animation-slide-top-small'

  const headerMenu = settings.headerMenu || {}
  const menuItems = headerMenu.menu || []

  const renderMenuItems = (items) => {
    return items.map(item => {
      const hasChildren = item.children && item.children.length > 0
      const target = item.openInNewTab ? ' target="_blank" rel="noopener noreferrer"' : ''
      const cssClass = item.cssClass ? ` class="${item.cssClass}"` : ''

      if (hasChildren) {
        return `<li class="uk-parent${item.cssClass ? ` ${item.cssClass}` : ''}">
          <a href="${item.url || '#'}">${item.title}</a>
          <div class="uk-navbar-dropdown">
            <ul class="uk-nav uk-navbar-dropdown-nav">
              ${item.children.map(child => `
                <li${child.cssClass ? ` class="${child.cssClass}"` : ''}>
                  <a href="${child.url || '#'}"${child.openInNewTab ? ' target="_blank" rel="noopener noreferrer"' : ''}>${child.title}</a>
                </li>
              `).join('')}
            </ul>
          </div>
        </li>`
      } else {
        return `<li${cssClass}><a href="${item.url || '#'}"${target}>${item.title}</a></li>`
      }
    }).join('')
  }

  const menuMarkup = menuItems.length > 0 ? renderMenuItems(menuItems) : ''
  const stickyAttr = isSticky ? ' uk-sticky="sel-target: .uk-navbar-container; cls-active: uk-navbar-sticky"' : ''
  const navbarAttr = `uk-navbar="mode: ${hoverMode ? 'hover' : 'click'}; animation: ${animation}"`

  let navbarContent

  if (alignment === 'right') {
    navbarContent = `
      <div class="uk-navbar-left">
        <a class="uk-navbar-item uk-logo" href="/" aria-label="Back to Home">
          <img src="/assets/images/logo.svg" alt="Logo" class="logo-image" style="max-height: 36px;" onerror="this.style.display='none'; this.nextElementSibling.style.display='block';">
          <span class="logo-text" style="display: none;">${settings.title || 'Logo'}</span>
        </a>
      </div>
      <div class="uk-navbar-right">
        <ul class="uk-navbar-nav">
          ${menuMarkup}
        </ul>
      </div>
    `
  } else if (alignment === 'center') {
    navbarContent = `
      <div class="uk-navbar-left">
        <a class="uk-navbar-item uk-logo" href="/" aria-label="Back to Home">
          <img src="/assets/images/logo.svg" alt="Logo" class="logo-image" style="max-height: 36px;" onerror="this.style.display='none'; this.nextElementSibling.style.display='block';">
          <span class="logo-text" style="display: none;">${settings.title || 'Logo'}</span>
        </a>
      </div>
      <div class="uk-navbar-center">
        <ul class="uk-navbar-nav">
          ${menuMarkup}
        </ul>
      </div>
    `
  } else {
    // left
    navbarContent = `
      <div class="uk-navbar-left">
        <a class="uk-navbar-item uk-logo" href="/" aria-label="Back to Home">
          <img src="/assets/images/logo.svg" alt="Logo" class="logo-image" style="max-height: 36px;" onerror="this.style.display='none'; this.nextElementSibling.style.display='block';">
          <span class="logo-text" style="display: none;">${settings.title || 'Logo'}</span>
        </a>
        <ul class="uk-navbar-nav">
          ${menuMarkup}
        </ul>
      </div>
    `
  }

  return `
    <header id="site_header"${stickyAttr}>
      <nav class="uk-navbar-container">
        <div class="uk-container">
          <div ${navbarAttr}>
            ${navbarContent}
          </div>
        </div>
      </nav>
    </header>
  `
}

function renderFooter (settings) {
  const footerMenu = settings.footerMenu || {}
  const menuItems = footerMenu.menu || []
  const currentYear = new Date().getFullYear()
  const siteTitle = settings.title || 'All rights reserved.'

  let menuMarkup = ''
  if (menuItems.length > 0) {
    menuMarkup = `
      <ul class="uk-subnav uk-subnav-divider uk-flex-center">
        ${menuItems.map(item => `
          <li${item.cssClass ? ` class="${item.cssClass}"` : ''}>
            <a href="${item.url || '#'}"${item.openInNewTab ? ' target="_blank" rel="noopener noreferrer"' : ''}>${item.title}</a>
          </li>
        `).join('')}
      </ul>
    `
  }

  return `
    <footer id="site_footer" class="uk-section uk-section-muted">
      <div class="uk-container">
        ${menuMarkup}
        <div class="uk-text-center uk-margin-top">
          <small>&copy;<span id="copyright_date">${currentYear}</span> ${siteTitle}</small>
        </div>
      </div>
    </footer>
  `
}

export default async (request, context) => {
  const reqUrl = new URL(request.url)

  // If request is for asset, return asset
  if (reqUrl.pathname.includes('.')) {
    return
  }

  const res = await context.next(request, { sendConditionalRequest: true })

  // If the response is a 304, it’s cached in the client and we can return it
  if (res.status === 304) {
    return res
  }

  let responseBody
  let siteSettings = {}
  let pageItem = null

  // Fetch page and global site settings from Contentful
  try {
    const urlObj = new URL(request.url)
    const variables = { slug: urlObj.pathname }
    const url = `https://graphql.contentful.com/content/v1/spaces/${Netlify.env.get('CONTENTFUL_SPACE')}/environments/${Netlify.env.get('CONTENTFUL_ENVIRONMENT')}`
    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${Netlify.env.get('CONTENTFUL_TOKEN')}`
    }
    const isPreview = Netlify.env.get('CONTENTFUL_PREVIEW') === 'true'
    const query = `query pageAndSettingsQuery($slug: String!) {
            pageCollection(where: { slug: $slug }, limit: 1, preview: ${isPreview}) {
                items {
                    sys {
                        id
                    }
                    slug
                    seoTitle
                    seoDescription
                    seoText{
                        title
                        copy
                    }
                }
            }
            siteSettingsCollection(limit: 1, preview: ${isPreview}) {
                items {
                    sys {
                        id
                    }
                    title
                    defaultSeoTitle
                    defaultSeoDescription
                    customScripts
                    customStyles
                    headerSticky
                    headerAlignment
                    headerDropdownHover
                    headerDropdownAnimation
                    headerMenu {
                        sys {
                            id
                        }
                        menuTitle
                        menu
                    }
                    footerMenu {
                        sys {
                            id
                        }
                        menuTitle
                        menu
                    }
                }
            }
        }`

    const response = await fetch(url, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify({ query: query, variables: variables })
    })

    if (response.ok) {
      const responseData = await response.json()
      pageItem = responseData.data?.pageCollection?.items?.[0]
      siteSettings = responseData.data?.siteSettingsCollection?.items?.[0] || {}
    }

    if (pageItem) {
      responseBody = `<!DOCTYPE html>
            <html lang="en">
            <head>
                ${renderHead(pageItem, siteSettings)}
            </head>
            <body>
                ${renderHeader(siteSettings)}
                <main uk-height-viewport>
                    <div id="loading" class="uk-flex uk-flex-center uk-flex-middle" uk-height-viewport>
                        <span uk-spinner="ratio: 3"></span>
                    </div>
                </main>
                <section class="uk-section">
                    <div id="seo_text" class="uk-container uk-text-small">
                        ${pageItem.seoText !== null ? pageItem.seoText.copy : ''}
                    </div>
                </section>
                ${renderFooter(siteSettings)}
                <script src="/js/theme-bundle.js"></script>
                ${siteSettings.customScripts || ''}
            </body>
            </html>`
      return new Response(responseBody, { status: response.status, statusText: response.statusText, headers: { 'content-type': 'text/html' } })
    } else {
      throw new TypeError('404 Not Found')
    }
  } catch (error) {
    console.error(error)

    // Render error page using siteSettings if retrieved, otherwise default fallback values
    const errorStatus = error.message.includes('404') ? 404 : 500
    const errorStatusText = error.message.includes('404') ? 'Not Found' : 'Internal Server Error'

    responseBody = `<!DOCTYPE html>
        <html lang="en">
        <head>
            ${renderHead(null, siteSettings)}
        </head>
        <body>
            ${renderHeader(siteSettings)}
            <main class="uk-flex uk-flex-center uk-flex-middle" style="min-height: 100vh;">
                <h1 class="uk-text-center">${errorStatus} ${errorStatusText}</h1>
            </main>
            ${renderFooter(siteSettings)}
            <script src="/js/theme-bundle.js"></script>
            ${siteSettings.customScripts || ''}
        </body>
        </html>`
    return new Response(responseBody, { status: errorStatus, statusText: errorStatusText, headers: { 'content-type': 'text/html' } })
  }
}
