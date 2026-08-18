/* eslint-disable no-undef */
// =============================================================================
// Page rendering
// =============================================================================
//
// The whole page is rendered here. One Contentful query, complete HTML out.
//
// This file is deliberately thin: it reads environment, fetches, renders and
// responds. Everything that builds markup lives in netlify/lib/, which has no
// platform dependencies so the same code runs under Node in
// scripts/render-fixture.js and in tests.
//
// =============================================================================

import { documentToHtmlString } from '@contentful/rich-text-html-renderer'

import { fetchPage } from '../lib/contentful.js'
import { renderDocument } from '../lib/document.js'
import { renderHeader } from '../lib/chrome/header.js'
import { renderFooter } from '../lib/chrome/footer.js'
import { renderSections } from '../lib/sections/wrapper.js'
import { escapeHtml } from '../lib/html.js'

const HTML_HEADERS = { 'content-type': 'text/html; charset=utf-8' }

function renderContext () {
  return {
    // documentToHtmlString escapes text nodes itself, so its output is the one
    // pre-escaped string the section renderers interpolate raw.
    richText: (json) => documentToHtmlString(json),
    onUnknown: (typename, id) => {
      console.warn(`No renderer registered for "${typename}" (entry ${id}) — section content skipped.`)
    }
  }
}

// The SEO text block sits below the page content and is plain copy, not a
// section, so it is rendered here rather than through the registry.
function renderSeoText (page) {
  const seo = page?.seoText
  if (!seo?.copy) return ''

  return `<section class="sd-section sd-section--white sd-section--space-small sd-seo-text" aria-label="${escapeHtml(seo.title || 'More information')}">
      <div class="sd-section__inner sd-container sd-rich-text">${escapeHtml(seo.copy)}</div>
    </section>`
}

function errorDocument (status, statusText, settings) {
  const main = `<section class="sd-section sd-section--white sd-section--space-xlarge">
      <div class="sd-section__inner sd-container">
        <h1>${status} ${escapeHtml(statusText)}</h1>
        <p><a href="/">Back to home</a></p>
      </div>
    </section>`

  return renderDocument({
    page: { seoTitle: `${status} ${statusText}` },
    settings,
    header: renderHeader(settings),
    main,
    footer: renderFooter(settings),
    status
  })
}

export default async (request) => {
  const url = new URL(request.url)

  // Static assets are served by the CDN, not rendered. netlify.toml already
  // excludes .css and .js; this catches images, fonts and the rest.
  if (url.pathname.includes('.')) return

  const isPreview = Netlify.env.get('CONTENTFUL_PREVIEW') === 'true'
  let settings = {}

  try {
    const result = await fetchPage({
      slug: url.pathname,
      space: Netlify.env.get('CONTENTFUL_SPACE'),
      environment: Netlify.env.get('CONTENTFUL_ENVIRONMENT'),
      token: Netlify.env.get('CONTENTFUL_TOKEN'),
      preview: isPreview
    })

    settings = result.settings

    // A partial response still renders — a missing field should degrade one
    // section, not blank the site — but it must be visible in the logs.
    if (result.errors) {
      console.error('Contentful GraphQL errors:', JSON.stringify(result.errors))
    }

    if (!result.page) {
      return new Response(errorDocument(404, 'Not Found', settings), {
        status: 404,
        headers: HTML_HEADERS
      })
    }

    const ctx = renderContext()
    const main = renderSections(result.page.sectionsCollection?.items, ctx) + renderSeoText(result.page)

    const body = renderDocument({
      page: result.page,
      settings,
      header: renderHeader(settings),
      main,
      footer: renderFooter(settings),
      canonical: `${url.origin}${url.pathname}`,
      isPreview
    })

    return new Response(body, { status: 200, headers: HTML_HEADERS })
  } catch (error) {
    console.error('Page render failed:', error)

    return new Response(errorDocument(500, 'Internal Server Error', settings), {
      status: 500,
      headers: HTML_HEADERS
    })
  }
}
