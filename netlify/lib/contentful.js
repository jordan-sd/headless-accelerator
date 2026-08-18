// =============================================================================
// Contentful query
// =============================================================================
//
// One query per page request. It fetches the page, its sections, and every
// registered section type's own fields in a single round trip — replacing the
// Phase 0 model, where the browser fetched the section list and then made one
// further request per component.
//
// The section fragments come from the registry, so adding a section type to
// netlify/lib/sections/registry.js extends this query automatically.
//
// =============================================================================

import { fragmentDefinitions, fragmentSpreads } from './sections/registry.js'

export function buildPageQuery () {
  return `
    ${fragmentDefinitions()}

    query pageQuery($slug: String!, $preview: Boolean!) {
      pageCollection(where: { slug: $slug }, limit: 1, preview: $preview) {
        items {
          sys { id }
          title
          slug
          seoTitle
          seoDescription
          seoText { title copy }
          sectionsCollection(limit: 25) {
            items {
              sys { id }
              title
              surface
              spacing
              width
              backgroundImage { url title description width height }
              componentsCollection(limit: 25) {
                items {
                  __typename
                  ... on Entry { sys { id } }
                  ${fragmentSpreads()}
                }
              }
            }
          }
        }
      }

      siteSettingsCollection(limit: 1, preview: $preview) {
        items {
          sys { id }
          title
          defaultSeoTitle
          defaultSeoDescription
          customStyles
          customScripts
          headerVariant
          headerSupportText
          headerSupportLink
          headerPromoText
          headerMenu { sys { id } menuTitle menu }
          headerMenuRight { sys { id } menuTitle menu }
          footerVariant
          footerTagline
          newsletterHeading
          newsletterActionUrl
          footerMenuColumnsCollection(limit: 4) { items { sys { id } menuTitle menu } }
          footerSocialMenu { sys { id } menuTitle menu }
          footerLegalMenu { sys { id } menuTitle menu }
        }
      }
    }
  `
}

// Throws on transport failure. Returns { page, settings, errors } otherwise —
// Contentful answers 200 with a null `data` when a query names a field the
// environment does not have, which is exactly what happens mid-migration, so
// errors are surfaced to the caller rather than collapsing into "no page".
export async function fetchPage ({ slug, space, environment, token, preview = false, fetchImpl = fetch }) {
  const url = `https://graphql.contentful.com/content/v1/spaces/${space}/environments/${environment}`

  const response = await fetchImpl(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({
      query: buildPageQuery(),
      variables: { slug, preview }
    })
  })

  if (!response.ok) {
    // Contentful puts the useful part in the body — "Unknown field" and its name
    // when the query is ahead of the environment's schema, which is the single
    // most likely failure mid-migration. Throwing the status alone turns a
    // one-line fix into a debugging session.
    const detail = await response.text().catch(() => '')
    throw new Error(`Contentful responded ${response.status} ${response.statusText}${detail ? `: ${detail.slice(0, 600)}` : ''}`)
  }

  const body = await response.json()

  return {
    page: body.data?.pageCollection?.items?.[0] || null,
    settings: body.data?.siteSettingsCollection?.items?.[0] || {},
    errors: body.errors || null
  }
}
