// Creates a demo page in Contentful so the edge function has something to render.
//
//   node scripts/seed-content.js --dry-run     # print the plan, write nothing
//   node scripts/seed-content.js               # create and publish
//
// Writes to a live Contentful environment, so it is deliberately explicit about
// what it will do and defaults to nothing destructive: entries are matched by a
// stable `seedKey`, so re-running updates the same entries rather than piling up
// duplicates. It never deletes anything.
//
// Needs CONTENTFUL_SPACE, CONTENTFUL_ENVIRONMENT and CONTENTFUL_MANAGEMENT_TOKEN.

require('dotenv').config({ quiet: true })

const CMA = 'https://api.contentful.com'
const CT_HEADER = 'application/vnd.contentful.management.v1+json'

const space = process.env.CONTENTFUL_SPACE
const environment = process.env.CONTENTFUL_ENVIRONMENT || 'master'
const token = process.env.CONTENTFUL_MANAGEMENT_TOKEN
const dryRun = process.argv.includes('--dry-run')

if (!space || !token) {
  console.error('Missing CONTENTFUL_SPACE or CONTENTFUL_MANAGEMENT_TOKEN.')
  process.exit(1)
}

const base = `${CMA}/spaces/${space}/environments/${environment}`

async function cma (url, { method = 'GET', body, version, contentType } = {}) {
  const headers = { Authorization: `Bearer ${token}` }
  if (body) headers['Content-Type'] = CT_HEADER
  if (version !== undefined) headers['X-Contentful-Version'] = String(version)
  if (contentType) headers['X-Contentful-Content-Type'] = contentType

  const res = await fetch(url, { method, headers, body: body ? JSON.stringify(body) : undefined })
  if (res.status === 404) return null
  if (!res.ok) throw new Error(`${method} ${url} -> ${res.status}\n${await res.text()}`)
  return res.status === 204 ? null : res.json()
}

let locale = 'en-US'
const link = (id) => ({ sys: { type: 'Link', linkType: 'Entry', id } })
const one = (value) => ({ [locale]: value })

// Rich text with the smallest valid shape the renderer accepts.
const richText = (paragraphs) => ({
  nodeType: 'document',
  data: {},
  content: paragraphs.map((text) => ({
    nodeType: 'paragraph',
    data: {},
    content: [{ nodeType: 'text', value: text, marks: [], data: {} }]
  }))
})

// Entries are keyed by a `title`-ish field carrying a stable marker so a re-run
// updates rather than duplicates. Contentful has no upsert, so this is a search
// followed by a create or update.
async function upsert (contentType, matchField, matchValue, fields) {
  const query = `?content_type=${contentType}&fields.${matchField}=${encodeURIComponent(matchValue)}&limit=1`
  const found = await cma(`${base}/entries${query}`)
  const existing = found?.items?.[0]

  if (dryRun) {
    console.log(`  ${existing ? 'update' : 'create'} ${contentType.padEnd(20)} ${matchValue}`)
    return { sys: { id: existing?.sys?.id || `dry-${contentType}-${matchValue}` } }
  }

  const entry = existing
    ? await cma(`${base}/entries/${existing.sys.id}`, { method: 'PUT', version: existing.sys.version, body: { fields } })
    : await cma(`${base}/entries`, { method: 'POST', contentType, body: { fields } })

  const published = await cma(`${base}/entries/${entry.sys.id}/published`, {
    method: 'PUT',
    version: entry.sys.version
  })

  console.log(`  ${existing ? 'updated' : 'created'} ${contentType.padEnd(20)} ${matchValue}`)
  return published || entry
}

async function main () {
  if (!dryRun) {
    const locales = await cma(`${base}/locales`)
    locale = (locales?.items || []).find((l) => l.default)?.code || 'en-US'
  }

  console.log(`${dryRun ? 'DRY RUN — ' : ''}seeding ${space}/${environment} (locale ${locale})\n`)

  // -- Sections' content
  const intro = await upsert('textHeaderSubhead', 'heading', 'and very treatable', {
    heading: one('and very treatable'),
    headingEmphasis: one('Sleep apnea is increasingly common'),
    subhead: one('Thousands of people have used our at-home sleep study to understand their nights and get their rest back.'),
    size: one('Large')
  })

  const explainer = await upsert('textContent', 'heading', 'How the home sleep study works', {
    heading: one('How the home sleep study works'),
    headingHighlight: one('Simple, and from your own bed —'),
    body: one(richText([
      'Order a test online and it arrives within two days. You wear it for a single night, post it back, and a board-certified sleep physician reviews the results.',
      'Most people have their results within a week, along with a clear recommendation for what to do next.'
    ])),
    size: one('Large')
  })

  const smallPrint = await upsert('textContent', 'heading', 'What the study measures', {
    heading: one('What the study measures'),
    body: one(richText([
      'Blood oxygen saturation, airflow, respiratory effort, heart rate and body position, recorded across a full night of sleep.'
    ])),
    size: one('Small')
  })

  // -- Sections, each exercising a different surface and spacing
  const s1 = await upsert('section', 'title', 'Home — Intro', {
    title: one('Home — Intro'),
    surface: one('White'),
    spacing: one('Large'),
    width: one('Contained'),
    components: one([link(intro.sys.id)])
  })

  const s2 = await upsert('section', 'title', 'Home — How it works', {
    title: one('Home — How it works'),
    surface: one('Light Grey'),
    spacing: one('Large'),
    width: one('Contained'),
    components: one([link(explainer.sys.id)])
  })

  const s3 = await upsert('section', 'title', 'Home — What it measures', {
    title: one('Home — What it measures'),
    surface: one('Brand Tint'),
    spacing: one('Medium'),
    width: one('Contained'),
    components: one([link(smallPrint.sys.id)])
  })

  // -- Page
  await upsert('page', 'slug', '/', {
    title: one('Home'),
    slug: one('/'),
    seoTitle: one('Sleep Doctor — at-home sleep studies'),
    seoDescription: one('Understand your sleep with a board-certified at-home sleep study.'),
    sections: one([link(s1.sys.id), link(s2.sys.id), link(s3.sys.id)])
  })

  // -- Menus and site settings, so the header and footer have content
  const headerMenu = await upsert('navigationMenu', 'menuTitle', 'Header — Categories', {
    menuTitle: one('Header — Categories'),
    menu: one([
      { title: 'Home Sleep Study', url: '/home-sleep-study' },
      { title: 'CPAP Products', url: '/cpap', children: [{ title: 'Machines', url: '/cpap/machines' }, { title: 'Masks', url: '/cpap/masks' }] },
      { title: 'Sleep Wellness', url: '/wellness' }
    ])
  })

  const learnMenu = await upsert('navigationMenu', 'menuTitle', 'Header — Learn', {
    menuTitle: one('Header — Learn'),
    menu: one([
      { title: 'Learn', url: '/learn' },
      { title: 'Sleep Quiz', url: '/quiz', cssClass: 'highlight' }
    ])
  })

  const shopColumn = await upsert('navigationMenu', 'menuTitle', 'Shop', {
    menuTitle: one('Shop'),
    menu: one([{ title: 'Home Sleep Study', url: '/hss' }, { title: 'CPAP Machines', url: '/cpap' }])
  })

  const legalMenu = await upsert('navigationMenu', 'menuTitle', 'Legal', {
    menuTitle: one('Legal'),
    menu: one([{ title: 'Privacy Policy', url: '/privacy' }, { title: 'Terms of Service', url: '/terms' }])
  })

  await upsert('siteSettings', 'title', 'Site Settings', {
    title: one('Site Settings'),
    defaultSeoTitle: one('Sleep Doctor'),
    defaultSeoDescription: one('Better sleep, backed by science.'),
    headerVariant: one('Navigation'),
    headerSupportText: one('Questions? Call us at 1-800-000-0000'),
    headerSupportLink: one('tel:18000000000'),
    headerPromoText: one('Free 2-Day Shipping on orders over $99'),
    headerMenu: one({ sys: { type: 'Link', linkType: 'Entry', id: headerMenu.sys.id } }),
    headerMenuRight: one({ sys: { type: 'Link', linkType: 'Entry', id: learnMenu.sys.id } }),
    footerVariant: one('Standard'),
    footerTagline: one('Better sleep, backed by science and supported by real people.'),
    footerMenuColumns: one([link(shopColumn.sys.id)]),
    footerLegalMenu: one({ sys: { type: 'Link', linkType: 'Entry', id: legalMenu.sys.id } })
  })

  console.log(`\n${dryRun ? 'Nothing was written.' : 'Done. Visit http://localhost:8888/ with `netlify dev` running.'}`)
}

main().catch((error) => {
  console.error(error.message)
  process.exit(1)
})
