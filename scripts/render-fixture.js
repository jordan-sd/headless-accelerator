// Renders a fixture page through the real render pipeline and writes it to
// public/preview.html.
//
//   node scripts/render-fixture.js
//
// Why this exists
// ---------------
// Everything that builds markup lives in netlify/lib/ and has no platform
// dependencies, so it runs under Node exactly as it does in the edge function.
// That means section output can be checked — visually, and by the design-parity
// agent — without a Contentful entry existing for it, and without a dev server.
//
// Verifying against real data is a different job: `netlify dev` does that.

import { writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { documentToHtmlString } from '@contentful/rich-text-html-renderer'

import { renderDocument } from '../netlify/lib/document.js'
import { renderHeader } from '../netlify/lib/chrome/header.js'
import { renderFooter } from '../netlify/lib/chrome/footer.js'
import { renderSections } from '../netlify/lib/sections/wrapper.js'

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'preview.html')

const richTextDoc = (paragraphs) => ({
  nodeType: 'document',
  data: {},
  content: paragraphs.map((text) => ({
    nodeType: 'paragraph',
    data: {},
    content: [{ nodeType: 'text', value: text, marks: [], data: {} }]
  }))
})

const menu = (menuTitle, items) => ({ menuTitle, menu: items })

const settings = {
  title: 'Sleep Doctor',
  defaultSeoTitle: 'Sleep Doctor',
  headerVariant: 'Navigation',
  headerSupportText: 'Questions? Call us at 1-800-000-0000',
  headerSupportLink: 'tel:18000000000',
  headerPromoText: 'Free 2-Day Shipping on orders over $99',
  headerMenu: menu('Categories', [
    { title: 'Home Sleep Study', url: '/home-sleep-study' },
    {
      title: 'CPAP Products',
      url: '/cpap',
      children: [
        { title: 'Machines', url: '/cpap/machines' },
        { title: 'Masks', url: '/cpap/masks' },
        { title: 'Accessories', url: '/cpap/accessories' }
      ]
    },
    { title: 'Sleep Accessories', url: '/accessories' },
    { title: 'Sleep Wellness', url: '/wellness' }
  ]),
  headerMenuRight: menu('Learn', [
    { title: 'Learn', url: '/learn' },
    { title: 'About Sleep Doctor', url: '/about' },
    { title: 'Sleep Quiz', url: '/quiz', cssClass: 'highlight' }
  ]),
  footerVariant: 'Standard',
  footerTagline: 'Better sleep, backed by science and supported by real people.',
  newsletterHeading: 'Join our mailing list',
  newsletterActionUrl: 'https://example.com/subscribe',
  footerMenuColumnsCollection: {
    items: [
      menu('Shop', [{ title: 'Home Sleep Study', url: '/hss' }, { title: 'CPAP Machines', url: '/cpap' }, { title: 'Masks', url: '/masks' }]),
      menu('Learn', [{ title: 'Sleep Health', url: '/health' }, { title: 'Guides', url: '/guides' }]),
      menu('Support', [{ title: 'My Account', url: '/account' }, { title: 'Contact', url: '/contact' }]),
      menu('About', [{ title: 'About Us', url: '/about' }, { title: 'Careers', url: '/careers' }])
    ]
  },
  footerSocialMenu: menu('Social', [
    { title: 'Instagram', url: 'https://instagram.com/example' },
    { title: 'YouTube', url: 'https://youtube.com/@example' }
  ]),
  footerLegalMenu: menu('Legal', [
    { title: 'Privacy Policy', url: '/privacy' },
    { title: 'Terms of Service', url: '/terms' },
    { title: 'Disclaimers', url: '/disclaimers' }
  ]),
  copyrightYear: 2026
}

const textHeaderSubhead = (id, size, heading, emphasis, subhead) => ({
  __typename: 'TextHeaderSubhead',
  sys: { id },
  heading,
  headingEmphasis: emphasis,
  subhead,
  size
})

const textContent = (id, size, heading, highlight, paragraphs) => ({
  __typename: 'TextContent',
  sys: { id },
  heading,
  headingHighlight: highlight,
  body: { json: richTextDoc(paragraphs) },
  size
})

const page = {
  sys: { id: 'fixture-page' },
  title: 'Fixture page',
  slug: '/fixture',
  seoTitle: 'Phase 2 render fixture',
  seoDescription: 'Every section surface, spacing and width, rendered by the real pipeline.',
  sectionsCollection: {
    items: [
      {
        // Text / Header+Subhead, Large: the page opener. Two heading runs in a
        // row on desktop, stacked on a phone.
        sys: { id: 'sec-ths-large' },
        title: 'Header and subhead, large',
        surface: 'White',
        spacing: 'Large',
        width: 'Contained',
        componentsCollection: {
          items: [textHeaderSubhead('ths-1', 'Large', 'Real patients,', 'real results',
            'Thousands of people have discovered better sleep with Sleep Doctor, and told us about it afterwards.')]
        }
      },
      {
        // Small: the runs stay in a row at both viewports.
        sys: { id: 'sec-ths-small' },
        title: 'Header and subhead, small',
        surface: 'Light Grey',
        spacing: 'Medium',
        width: 'Contained',
        componentsCollection: {
          items: [textHeaderSubhead('ths-2', 'Small', 'The same section,', 'one step down',
            'Small holds the two runs in a row at every width, where Large stacks them on a phone.')]
        }
      },
      {
        // headingEmphasis is optional: no serif run, no gradient.
        sys: { id: 'sec-ths-plain' },
        title: 'Header and subhead, single run',
        surface: 'Brand Tint',
        spacing: 'Small',
        width: 'Contained',
        componentsCollection: {
          items: [textHeaderSubhead('ths-3', 'Small', 'A heading with no emphasis run', undefined,
            'The serif gradient run is optional, and the heading still reads as one line without it.')]
        }
      },
      {
        // Primary/80 is the dark band's own background, so the heading and the
        // subhead read --sd-section-accent instead of naming it.
        sys: { id: 'sec-ths-dark' },
        title: 'Header and subhead, dark surface',
        surface: 'Dark',
        spacing: 'Large',
        width: 'Contained',
        componentsCollection: {
          items: [textHeaderSubhead('ths-4', 'Large', 'On the dark band,', 'the accent inverts',
            'The brand ink would be invisible on this surface, so both runs and the subhead read the section accent.')]
        }
      },
      {
        sys: { id: 'sec-white' },
        title: 'Introduction',
        surface: 'White',
        spacing: 'Large',
        width: 'Contained',
        componentsCollection: {
          items: [textContent('tc-1', 'Large', 'and very treatable', 'Sleep apnea is increasingly common',
            ['Lorem ipsum dolor sit amet consectetur. Vitae pretium sed pharetra dignissim volutpat tincidunt sagittis.',
              'A second paragraph, to show the rhythm between blocks inside a rich text field.'])]
        }
      },
      {
        sys: { id: 'sec-light' },
        title: 'On the light surface',
        surface: 'Light Grey',
        spacing: 'Medium',
        width: 'Contained',
        componentsCollection: {
          items: [textContent('tc-2', 'Small', 'at the small size', 'The same section',
            ['Smaller heading and body step, on the light grey surface.'])]
        }
      },
      {
        sys: { id: 'sec-brand' },
        title: 'On the brand tint',
        surface: 'Brand Tint',
        spacing: 'Small',
        width: 'Contained',
        componentsCollection: {
          items: [textContent('tc-3', 'Small', 'on a tinted band', 'Brand tint', ['Small spacing, brand tint surface.'])]
        }
      },
      {
        sys: { id: 'sec-dark' },
        title: 'On the dark surface',
        surface: 'Dark',
        spacing: 'Large',
        width: 'Contained',
        componentsCollection: {
          items: [textContent('tc-4', 'Large', 'inverts its text', 'The dark surface',
            ['Headings and links invert automatically, so a section does not have to know which surface it landed on.'])]
        }
      },
      {
        // Every component unregistered: this section should render nothing at
        // all rather than an empty padded band.
        sys: { id: 'sec-empty' },
        title: 'Legacy entries only',
        surface: 'White',
        spacing: 'XLarge',
        componentsCollection: { items: [{ __typename: 'LegacyCard', sys: { id: 'legacy-1' } }] }
      }
    ]
  }
}

const skipped = []
const ctx = {
  richText: (json) => documentToHtmlString(json),
  onUnknown: (typename, id) => skipped.push(`${typename} (${id})`)
}

const html = renderDocument({
  page,
  settings,
  header: renderHeader(settings),
  main: renderSections(page.sectionsCollection.items, ctx),
  footer: renderFooter(settings),
  canonical: 'https://example.com/fixture'
})

writeFileSync(OUT, html)
console.log(`Wrote ${OUT} (${html.length} bytes)`)
console.log(skipped.length ? `Skipped unregistered: ${skipped.join(', ')}` : 'No unregistered components.')
