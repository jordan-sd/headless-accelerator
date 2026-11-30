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
  // FIXTURE_FOOTER=Simple node scripts/render-fixture.js renders the other
  // footer variant; everything below is shared by both.
  footerVariant: process.env.FIXTURE_FOOTER || 'Standard',
  newsletterHeading: 'Better sleep, delivered',
  footerTagline: 'Join our mailing list for regular sleep tips, exclusive deals, and more.',
  newsletterActionUrl: 'https://example.com/subscribe?list=footer&source=site',
  footerMenuColumnsCollection: {
    items: [
      menu('SHOP', [
        { title: 'Home Sleep Study', url: '/hss' },
        { title: 'CPAP', url: '/cpap' },
        { title: 'Bedding', url: '/bedding' },
        { title: 'Snoring', url: '/snoring' },
        { title: 'Sleep Coaching', url: '/coaching' },
        { title: 'Shop by Brand', url: '/brands' },
        { title: 'Best Sellers', url: '/best-sellers' },
        { title: 'HSA/FSA', url: '/hsa-fsa' }
      ]),
      menu('LEARN', [
        { title: 'Sleep Health & Education', url: '/health' },
        { title: 'Product Reviews', url: '/reviews' },
        { title: 'Expert Videos', url: '/videos' },
        { title: 'Find Your Chronotype', url: '/chronotype' },
        { title: 'Customer Stories & Reviews', url: '/stories' },
        { title: 'Take Sleep Quiz', url: '/quiz' }
      ]),
      menu('SUPPORT', [
        { title: 'My Account', url: '/account' },
        { title: 'Help Center', url: '/help' },
        { title: 'Manage Subscriptions', url: '/subscriptions' },
        { title: 'Shipping & Returns', url: '/shipping' },
        { title: 'Price Match Guarantee', url: '/price-match' },
        { title: 'Refer a Friend', url: '/refer' },
        { title: 'Contact Us', url: '/contact' },
        { title: 'Clinical Follow-Up Program', url: '/follow-up' },
        { title: 'Forum', url: '/forum' }
      ]),
      menu('ABOUT', [
        { title: 'About Us', url: '/about' },
        { title: 'Clinical Care Team', url: '/care-team' },
        { title: 'Editorial Guidelines', url: '/editorial' },
        { title: 'Careers', url: '/careers' },
        { title: 'In the News', url: '/news' },
        { title: 'Provider Referrals', url: '/referrals' }
      ])
    ]
  },
  // Icons are picked by cssClass. `twitter` is the alias for x; Pinterest has
  // no icon, so it exercises the text-link fallback.
  footerSocialMenu: menu('Social', [
    { title: 'Facebook', url: 'https://facebook.com/example', cssClass: 'facebook', openInNewTab: true },
    { title: 'X', url: 'https://x.com/example', cssClass: 'twitter', openInNewTab: true },
    { title: 'YouTube', url: 'https://youtube.com/@example', cssClass: 'youtube', openInNewTab: true },
    { title: 'Instagram', url: 'https://instagram.com/example', cssClass: 'instagram', openInNewTab: true },
    { title: 'TikTok', url: 'https://tiktok.com/@example', cssClass: 'tiktok', openInNewTab: true },
    { title: 'Pinterest', url: 'https://pinterest.com/example', cssClass: 'pinterest', openInNewTab: true }
  ]),
  footerLegalMenu: menu('Legal', [
    { title: 'Privacy Policy', url: '/privacy' },
    { title: 'Terms of Service', url: '/terms' },
    { title: 'Disclaimers', url: '/disclaimers' },
    { title: '*Medical Disclaimers', url: '/medical-disclaimers', cssClass: 'highlight' }
  ]),
  copyrightText: process.env.FIXTURE_FOOTER === 'Simple' ? '©2026 Sleep Doctor LLC' : ''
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

// Inline SVG placeholders, so the fixture renders complete without a network
// request or a Contentful asset behind it. Contentful reports width and height
// on every asset and the sections pass both straight through, so the fixture
// carries them too — otherwise the images would have no aspect ratio here and
// the parity screenshots would reflow as they load.
const asset = (markup, width, height, description) => ({
  url: `data:image/svg+xml,${encodeURIComponent(markup)}`,
  title: description || 'Placeholder',
  description,
  width,
  height
})

// A described asset: alt text comes from the asset Description, so this is the
// path that renders real alt text.
const photoAsset = (label) => asset(
  '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="0 0 480 480"><rect width="480" height="480" fill="#0f4c5c"/><circle cx="240" cy="190" r="78" fill="#ffffff" opacity="0.85"/><rect x="120" y="292" width="240" height="140" rx="70" fill="#ffffff" opacity="0.85"/></svg>',
  480, 480, label)

// An undescribed asset is decorative and renders alt="", which is the path the
// stat icons and the headshots take.
const iconAsset = () => asset(
  '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48"><circle cx="24" cy="24" r="22" fill="none" stroke="currentColor" stroke-width="3"/><path d="M14 25l7 7 13-14" fill="none" stroke="currentColor" stroke-width="3"/></svg>',
  48, 48, '')

const avatarAsset = () => asset(
  '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240"><rect width="240" height="240" fill="#d9e6ea"/><circle cx="120" cy="96" r="42" fill="#0f4c5c"/><path d="M40 220c0-44 36-72 80-72s80 28 80 72z" fill="#0f4c5c"/></svg>',
  240, 240, '')

// mediaItem, used as a stat tile: title is the number, body the label, image
// the icon.
const statTile = (id, number, label) => ({
  sys: { id },
  title: number,
  body: label,
  image: iconAsset()
})

const mediaTiles = (id, imagePosition, heading, emphasis, subhead, tiles) => ({
  __typename: 'MediaTiles',
  sys: { id },
  heading,
  headingEmphasis: emphasis,
  subhead,
  image: photoAsset('A clinician reviewing a sleep study with a patient'),
  imagePosition,
  tilesCollection: { items: tiles }
})

const disclosureItem = (id, title, paragraphs) => ({
  sys: { id },
  title,
  body: { json: richTextDoc(paragraphs) }
})

const textDisclosure = (id, presentation, title, items) => ({
  __typename: 'TextDisclosure',
  sys: { id },
  presentation,
  title,
  itemsCollection: { items }
})

// mediaItem again, as a person: title is the name, body the role, and the
// optional link is the "View Full Profile" control on the card layouts.
const teamMember = (id, name, role, linkLabel, linkUrl) => ({
  sys: { id },
  title: name,
  body: role,
  image: avatarAsset(),
  linkLabel,
  linkUrl
})

const trustTeam = (id, layout, heading, emphasis, subhead, members, options = {}) => ({
  __typename: 'TrustTeam',
  sys: { id },
  layout,
  eyebrow: options.eyebrow,
  heading,
  headingEmphasis: emphasis,
  subhead,
  carouselLabel: options.carouselLabel,
  membersCollection: { items: members }
})

const tiles = [
  statTile('mt-tile-1', '96%', 'of patients report better sleep'),
  statTile('mt-tile-2', '1M+', 'nights of sleep data analysed'),
  statTile('mt-tile-3', '4.8', 'average rating across 12,000 reviews'),
  statTile('mt-tile-4', '48hr', 'average time to a scored result')
]

const faqItems = [
  disclosureItem('di-1', 'How does an at-home sleep study work?',
    ['You wear a small recorder for one night at home, then post it back. A board-certified physician reads the study and signs the report.',
      'No clinic visit, no wires, and no waiting list.']),
  disclosureItem('di-2', 'Is it covered by insurance?',
    ['Most plans cover a home sleep apnea test when it is ordered by a physician. We check your benefits before anything ships.']),
  disclosureItem('di-3', 'What happens after the results come back?',
    ['A sleep clinician walks you through the report and, if treatment is warranted, writes the prescription and sets up the equipment.'])
]

const tabItems = [
  disclosureItem('di-4', 'Diagnose',
    ['One night with the recorder is enough to tell whether apnea is present and how severe it is.']),
  disclosureItem('di-5', 'Treat',
    ['CPAP, an oral appliance, or positional therapy — the report decides, not a sales page.']),
  disclosureItem('di-6', 'Follow up',
    ['Usage data comes back automatically, so pressure and mask fit are adjusted on evidence rather than guesswork.'])
]

const team = [
  teamMember('tm-1', 'Dr. Michael Breus', 'Founder, Clinical Psychologist'),
  teamMember('tm-2', 'Dr. Anita Raman', 'Board-Certified Sleep Physician'),
  teamMember('tm-3', 'Renee Alvarez, RRT', 'Respiratory Therapist'),
  teamMember('tm-4', 'Dr. Sam Okafor', 'Pulmonologist'),
  teamMember('tm-5', 'Joanne Liu, RPSGT', 'Sleep Technologist'),
  teamMember('tm-6', 'Dr. Priya Nair', 'Behavioural Sleep Medicine')
]

// The Stacked Cards frame draws a "View Full Profile" link on each card, so the
// link path needs a fixture of its own — an item renders a link only when both
// the label and the URL are filled in.
const teamWithLinks = team.slice(0, 3).map((member) => ({
  ...member,
  sys: { id: `${member.sys.id}-linked` },
  linkLabel: 'View full profile',
  linkUrl: '/team/profile'
}))

// -- Media / Multicolumn, Media / Content+Media, Media / Video ----------------

// A landscape placeholder, for the sections that crop a wide image rather than
// a square one. Described, so it renders real alt text.
const sceneAsset = (label) => asset(
  '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="427" viewBox="0 0 640 427"><rect width="640" height="427" fill="#0f4c5c"/><rect x="48" y="48" width="248" height="331" rx="16" fill="#ffffff" opacity="0.85"/><circle cx="470" cy="150" r="70" fill="#ffffff" opacity="0.6"/><rect x="344" y="248" width="252" height="131" rx="16" fill="#ffffff" opacity="0.45"/></svg>',
  640, 427, label)

// 16:9, which is the box every Centered and Gallery player draws.
const posterAsset = (label) => asset(
  '<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720"><rect width="1280" height="720" fill="#123f4d"/><circle cx="640" cy="360" r="120" fill="#ffffff" opacity="0.25"/><rect x="0" y="600" width="1280" height="120" fill="#000000" opacity="0.25"/></svg>',
  1280, 720, label)

// 9:16, which is the box the Testimonial player draws.
const portraitPosterAsset = (label) => asset(
  '<svg xmlns="http://www.w3.org/2000/svg" width="720" height="1280" viewBox="0 0 720 1280"><rect width="720" height="1280" fill="#123f4d"/><circle cx="360" cy="440" r="150" fill="#ffffff" opacity="0.3"/><rect x="120" y="660" width="480" height="420" rx="60" fill="#ffffff" opacity="0.3"/></svg>',
  720, 1280, label)

// The corner lockup Figma draws over the Centered player. Undescribed, so it
// renders alt="" — it repeats the heading beside it.
const badgeAsset = () => asset(
  '<svg xmlns="http://www.w3.org/2000/svg" width="180" height="72" viewBox="0 0 180 72"><rect width="180" height="72" rx="12" fill="#ffffff" opacity="0.92"/><rect x="16" y="22" width="96" height="12" rx="6" fill="#0f4c5c"/><rect x="16" y="42" width="64" height="10" rx="5" fill="#0f4c5c" opacity="0.6"/><circle cx="146" cy="36" r="18" fill="#0f4c5c"/></svg>',
  180, 72, '')

// A rich text document with a lead paragraph, a plain bullet list, and the
// bold-led feature rows the Stylized Card treatment promotes to two lines.
// `features` is [title, description] pairs; the leading bold run is what the
// stylesheet reads as the row's title, so it is a mark rather than markup.
const richTextBody = (paragraphs, bullets = [], features = []) => {
  const paragraph = (runs) => ({
    nodeType: 'paragraph',
    data: {},
    content: runs
  })

  const run = (value, marks = []) => ({ nodeType: 'text', value, marks, data: {} })

  const listItem = (runs) => ({
    nodeType: 'list-item',
    data: {},
    content: [paragraph(runs)]
  })

  const content = paragraphs.map((text) => paragraph([run(text)]))

  if (bullets.length) {
    content.push({
      nodeType: 'unordered-list',
      data: {},
      content: bullets.map((text) => listItem([run(text)]))
    })
  }

  if (features.length) {
    content.push({
      nodeType: 'unordered-list',
      data: {},
      content: features.map(([title, description]) => listItem([
        run(title, [{ type: 'bold' }]),
        run(` ${description}`)
      ]))
    })
  }

  return { nodeType: 'document', data: {}, content }
}

// mediaItem a third time, as a multicolumn column: title is the step or card
// heading, body the copy line, image the illustration, and the two link fields
// the button that only Content Cards draws.
const columnItem = (id, title, body, options = {}) => ({
  sys: { id },
  title,
  body,
  image: options.image === false ? undefined : sceneAsset(options.imageLabel || `Illustration for ${title}`),
  linkLabel: options.linkLabel,
  linkUrl: options.linkUrl
})

const mediaMulticolumn = (id, presentation, heading, emphasis, items, options = {}) => ({
  __typename: 'MediaMulticolumn',
  sys: { id },
  presentation,
  stepNumbers: options.stepNumbers,
  itemMedia: options.itemMedia,
  columns: options.columns,
  eyebrow: options.eyebrow,
  heading,
  headingEmphasis: emphasis,
  subhead: options.subhead,
  itemsCollection: { items }
})

const mediaContentMedia = (id, mediaPosition, copyTreatment, heading, emphasis, body, options = {}) => ({
  __typename: 'MediaContentMedia',
  sys: { id },
  eyebrow: options.eyebrow,
  heading,
  headingEmphasis: emphasis,
  body: { json: body },
  image: sceneAsset(options.imageLabel || 'A clinician and a patient reviewing results together'),
  mediaPosition,
  copyTreatment,
  // Undefined unless a fixture sets it, which is what an entry saved before the
  // field existed looks like — so the default-fallback path is exercised by every
  // entry that does not opt in.
  blockStyle: options.blockStyle,
  ctaLabel: options.ctaLabel,
  ctaUrl: options.ctaUrl
})

const mediaVideo = (id, presentation, heading, emphasis, options = {}) => ({
  __typename: 'MediaVideo',
  sys: { id },
  presentation,
  eyebrow: options.eyebrow,
  heading,
  headingEmphasis: emphasis,
  subhead: options.subhead,
  posterImage: options.posterImage,
  videoAsset: options.videoAsset,
  embedUrl: options.embedUrl,
  videoTitle: options.videoTitle,
  captionsFile: options.captionsFile,
  transcript: options.transcript,
  galleryVideos: options.galleryVideos,
  badgeImage: options.badgeImage
})

// Numbered steps: the Columns presentation with the badges on and media off.
const steps = [
  columnItem('mm-step-1', 'Order the test', 'It ships the same day, in a box small enough for a letterbox.', { image: false }),
  columnItem('mm-step-2', 'Sleep one night', 'Wear the recorder at home, in your own bed, then post it back.', { image: false }),
  columnItem('mm-step-3', 'Read your results', 'A board-certified physician scores the study and signs the report.', { image: false })
]

// The same three columns with their illustrations on.
const columns = [
  columnItem('mm-col-1', 'Home sleep study', 'One night with a recorder is enough to tell whether apnea is present.'),
  columnItem('mm-col-2', 'Treatment that fits', 'CPAP, an oral appliance or positional therapy — the report decides.'),
  columnItem('mm-col-3', 'Care that continues', 'Usage data comes back automatically, so the fit is adjusted on evidence.')
]

// Four, for the grid and rail presentations that fill a four-across row.
const cards = [
  columnItem('mm-card-1', 'Sleep apnea', 'The most common sleep-disordered breathing diagnosis, and the most treatable.'),
  columnItem('mm-card-2', 'Insomnia', 'When the problem is falling asleep rather than breathing through it.'),
  columnItem('mm-card-3', 'Restless legs', 'A movement disorder that keeps the night fragmented.'),
  columnItem('mm-card-4', 'Circadian rhythm', 'Sleep at the wrong time of day is still not enough sleep.')
]

// Six, for the Carousel. The count matters: `rail` sizes its cards so exactly
// `columns` of them fit the track, so a rail given four items at four across has
// scrollWidth === clientWidth, sits with both arrows aria-disabled, and never
// exercises the scroll path at all. Six against four columns is what makes the
// arrows, the dot pagination and their disabled-at-the-ends states real.
const carouselCards = [
  ...cards,
  columnItem('mm-card-5', 'Narcolepsy', 'Excessive daytime sleepiness that a night of rest does not resolve.'),
  columnItem('mm-card-6', 'Parasomnias', 'Walking, talking and eating asleep are all more common than people expect.')
]

// Content Cards: media off, two across, and the link fields filled in, which is
// the one presentation Figma draws a button on. Blue then orange, by position.
const contentCards = [
  columnItem('mm-cta-1', 'Talk to a clinician', 'A sleep physician walks you through the report and what comes next.',
    { image: false, linkLabel: 'Schedule now', linkUrl: '/schedule' }),
  columnItem('mm-cta-2', 'Ask us anything', 'Questions about coverage, equipment or timing go to a real person.',
    { image: false, linkLabel: 'Email us', linkUrl: 'mailto:hello@example.com' })
]

// Gallery posters are plain URLs rather than Contentful assets, and safeUrl
// blocks the data: scheme, so a data-URI poster would render as src="#". This
// path is relative to public/preview.html so it resolves both from the file
// system and from the dev server.
const GALLERY_POSTER = 'assets/images/logo.svg'

const galleryVideos = [
  {
    videoUrl: 'https://player.example.com/embed/what-is-apnea',
    posterUrl: GALLERY_POSTER,
    label: 'What sleep apnea actually is',
    transcript: 'Narrator: Sleep apnea is a breathing disorder, not a snoring problem.'
  },
  {
    videoUrl: 'https://player.example.com/embed/using-the-recorder',
    posterUrl: GALLERY_POSTER,
    label: 'Using the recorder at home'
  },
  {
    videoUrl: 'https://player.example.com/embed/reading-your-report',
    posterUrl: GALLERY_POSTER,
    label: 'Reading your report',
    transcript: 'Dr. Raman: The AHI number is the one everybody asks about first.'
  },
  {
    videoUrl: 'https://player.example.com/embed/first-week-on-cpap',
    posterUrl: GALLERY_POSTER,
    label: 'Your first week on CPAP'
  },
  // A fifth item, past the four-tile limit, and a malformed one: both should be
  // dropped rather than rendering a blank tile.
  { videoUrl: 'https://player.example.com/embed/extra', posterUrl: GALLERY_POSTER, label: 'Past the limit' },
  { videoUrl: 'https://player.example.com/embed/no-label', posterUrl: GALLERY_POSTER }
]

// mediaItem once more, as a Text / List row: title is the row heading, body the
// line of copy, and image the artwork the Icons marker draws. The Numbers marker
// ignores the image and counts the rows instead.
const listRow = (id, title, body) => ({
  sys: { id },
  title,
  body,
  image: iconAsset()
})

const textList = (id, marker, items) => ({
  __typename: 'TextList',
  sys: { id },
  marker,
  itemsCollection: { items }
})

const listRows = [
  listRow('tl-row-1', 'Order your test', 'It ships the same day and arrives in a plain box with everything you need.'),
  listRow('tl-row-2', 'Sleep in your own bed', 'One night wearing the ring and the chest sensor, no lab and no wires.'),
  listRow('tl-row-3', 'Get a scored result', 'A sleep physician reads the study and writes up what it found.'),
  listRow('tl-row-4', 'Start treatment', 'If you need a CPAP, your prescription and your machine come from the same place.')
]

// A column logo with no Description of its own, so Simple Table falls back to the
// column label for its alt text — the path that keeps an image-headed column
// readable.
const logoAsset = () => asset(
  '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="40" viewBox="0 0 160 40"><rect width="160" height="40" rx="8" fill="#0f4c5c"/><circle cx="26" cy="20" r="10" fill="#ffffff"/><rect x="48" y="14" width="92" height="12" rx="6" fill="#ffffff" opacity="0.85"/></svg>',
  160, 40, '')

const textComparison = (id, presentation, heading, emphasis, table, options = {}) => ({
  __typename: 'TextComparison',
  sys: { id },
  presentation,
  heading,
  headingEmphasis: emphasis,
  subhead: options.subhead,
  table,
  columnImagesCollection: options.columnImages ? { items: options.columnImages } : undefined
})

// One comparison, read four ways. Versus and Cards take the cell titles and
// values, the tables take the row labels, and the highlighted column is the
// first one in every presentation.
const versusTable = {
  columns: [
    { label: 'Sleep Doctor', highlight: true, summary: 'One plan, one clinician, start to finish' },
    { label: 'A walk-in clinic', summary: 'Whoever is on shift today' }
  ],
  rows: [
    {
      label: 'Where you sleep',
      cells: [
        { state: 'yes', title: 'Test at home', value: 'Your own bed, your own routine, one night.' },
        { state: 'no', title: 'Test in a lab', value: 'A scheduled overnight stay with wires and a technician.' }
      ]
    },
    {
      label: 'Time to a result',
      cells: [
        { state: 'yes', title: 'Scored in 48 hours', value: 'A physician reads the study and writes it up.' },
        { state: 'no', title: 'Two to six weeks', value: 'The read is queued behind the rest of the clinic.' }
      ]
    },
    {
      label: 'Treatment in one place',
      cells: [
        { state: 'yes', title: 'Prescription and machine', value: 'The same team fits the CPAP it prescribed.' },
        { state: 'no', title: 'A referral elsewhere', value: 'A second provider, a second intake, a second wait.' }
      ]
    }
  ]
}

// Four columns and a "partly" state: the widest grid Figma draws, and the one
// state only Simple Table dresses.
const simpleTable = {
  columns: [
    { label: 'Sleep Doctor', highlight: true },
    { label: 'Brand B' },
    { label: 'Brand C' },
    { label: 'Brand D' }
  ],
  rows: [
    { label: 'Test from home', cells: [{ state: 'yes' }, { state: 'yes' }, { state: 'partly' }, { state: 'no' }] },
    { label: 'Physician-scored study', cells: [{ state: 'yes' }, { state: 'partly' }, { state: 'no' }, { state: 'no' }] },
    { label: 'Prescription included', cells: [{ state: 'yes' }, { state: 'no' }, { state: 'no' }, { state: 'no' }] },
    { label: 'CPAP supplies', cells: [{ state: 'yes' }, { state: 'yes' }, { state: 'no' }, { state: 'partly' }] },
    // A short row: padded with blanks rather than shifted, so column 4 stays
    // column 4.
    { label: 'Ongoing coaching', cells: [{ state: 'yes' }, { state: 'no' }] }
  ]
}

// -- Navigation / Page Nav, Promotion / CTA Banner ----------------------------

const navigationPageNav = (id, presentation, links, options = {}) => ({
  __typename: 'NavigationPageNav',
  sys: { id },
  presentation,
  heading: options.heading,
  navLabel: options.navLabel,
  links
})

const promotionCtaBanner = (id, treatment, message, ctaLabel, ctaUrl, options = {}) => ({
  __typename: 'PromotionCtaBanner',
  sys: { id },
  treatment,
  message,
  highlight: options.highlight,
  footnote: options.footnote,
  ctaLabel,
  ctaUrl
})

// The six links both desktop frames draw, with the first marked current — the
// only link that may be, and the one aria-current="location" lands on.
const pageNavLinks = [
  { label: 'Overview', anchor: 'overview', current: true },
  { label: 'Treatment Options', anchor: 'treatment-options' },
  { label: 'Your Team', anchor: 'your-team' },
  { label: 'Education', anchor: 'education' },
  { label: 'CPAP Tips', anchor: 'cpap-tips' },
  { label: 'FAQ', anchor: 'faq' }
]

// The same list with everything the JSON field cannot validate: a pasted leading
// `#`, a second `current`, an off-page URL, a rooted path, a chip with no words,
// a link with no target, and enough valid rows to push past the eight-link cap.
// Only the first `current` counts and the four bad rows drop, so this renders as
// eight chips rather than twelve.
const pageNavLinksEdge = [
  { label: 'Overview', anchor: '#overview', current: true },
  { label: 'Treatment Options', anchor: 'treatment-options', current: true },
  { label: 'Off site', anchor: 'https://example.com/sleep-apnea' },
  { label: 'Another page', anchor: '/sleep-apnea' },
  { label: '', anchor: 'no-label' },
  { label: 'No target', anchor: '' },
  { label: 'Your Team', anchor: 'your-team' },
  { label: 'Education', anchor: 'education' },
  { label: 'CPAP Tips', anchor: 'cpap-tips' },
  { label: 'FAQ', anchor: 'faq' },
  { label: 'Insurance', anchor: 'insurance' },
  { label: 'Past the cap', anchor: 'past-the-cap' }
]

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
        // Media / Tiles, Image Left: the drawn arrangement, four tiles, no
        // subhead — which is how all four Figma frames carry it.
        sys: { id: 'sec-mt-left' },
        title: 'Media tiles, image left',
        surface: 'White',
        spacing: 'Large',
        width: 'Contained',
        componentsCollection: {
          items: [mediaTiles('mt-1', 'Image Left', 'Care that keeps going', 'after the diagnosis', undefined, tiles)]
        }
      },
      {
        // Image Right, and the optional subhead filled in: the photo swaps
        // sides on desktop and is still first on a phone.
        sys: { id: 'sec-mt-right' },
        title: 'Media tiles, image right',
        surface: 'Light Grey',
        spacing: 'Medium',
        width: 'Contained',
        componentsCollection: {
          items: [mediaTiles('mt-2', 'Image Right', 'The same section,', 'mirrored',
            'The subhead slot is hidden in every Figma frame but modelled, so this is the only place it is exercised.', tiles)]
        }
      },
      {
        // Dark: the serif gradient run is brand-on-brand here, which is where
        // it fails if the accent does not invert with the surface.
        sys: { id: 'sec-mt-dark' },
        title: 'Media tiles, dark surface',
        surface: 'Dark',
        spacing: 'Large',
        width: 'Contained',
        componentsCollection: {
          items: [mediaTiles('mt-3', 'Image Left', 'On the dark band,', 'the numbers invert', undefined, tiles)]
        }
      },
      {
        // Text / Disclosure, Accordion with a section title: the labels descend
        // to h3 under it.
        sys: { id: 'sec-td-accordion' },
        title: 'Disclosure, accordion',
        surface: 'Brand Tint',
        spacing: 'Medium',
        width: 'Contained',
        componentsCollection: {
          items: [textDisclosure('td-1', 'Accordion', 'Frequently asked questions', faqItems)]
        }
      },
      {
        // Tabs, no title — which is what both tabs frames draw, so the labels
        // are the top level and take h2.
        sys: { id: 'sec-td-tabs' },
        title: 'Disclosure, tabs',
        surface: 'White',
        spacing: 'Medium',
        width: 'Contained',
        componentsCollection: {
          items: [textDisclosure('td-2', 'Tabs', undefined, tabItems)]
        }
      },
      {
        // Both presentations on the dark band. Figma draws neither there, so
        // the four restated colours in the partial are the section's own
        // decision and this is where they are checked.
        sys: { id: 'sec-td-accordion-dark' },
        title: 'Disclosure, accordion, dark surface',
        surface: 'Dark',
        spacing: 'Large',
        width: 'Contained',
        componentsCollection: {
          items: [textDisclosure('td-3', 'Accordion', 'The same questions, inverted', faqItems)]
        }
      },
      {
        sys: { id: 'sec-td-tabs-dark' },
        title: 'Disclosure, tabs, dark surface',
        surface: 'Dark',
        spacing: 'Medium',
        width: 'Contained',
        componentsCollection: {
          items: [textDisclosure('td-4', 'Tabs', undefined, tabItems)]
        }
      },
      {
        // Trust / Team, Horizontal Scroll: the one layout with behaviour. The
        // arrows and dots render hidden and are unhidden by the behaviour.
        sys: { id: 'sec-tt-scroll' },
        title: 'Team, horizontal scroll',
        surface: 'White',
        spacing: 'Large',
        width: 'Contained',
        componentsCollection: {
          items: [trustTeam('tt-1', 'Horizontal Scroll', 'Meet the people', 'behind the science',
            'Board-certified physicians, therapists and technologists who read every study.', team,
            { eyebrow: 'Our team', carouselLabel: 'Scroll to see more' })]
        }
      },
      {
        sys: { id: 'sec-tt-stacked' },
        title: 'Team, stacked simple',
        surface: 'Light Grey',
        spacing: 'Medium',
        width: 'Contained',
        componentsCollection: {
          items: [trustTeam('tt-2', 'Stacked Simple', 'The same people,', 'stacked', undefined, team.slice(0, 4))]
        }
      },
      {
        // No header at all, which the Two Column frame draws: the names are the
        // top level here and take h2 rather than skipping to h3.
        sys: { id: 'sec-tt-two-col' },
        title: 'Team, two column',
        surface: 'Brand Tint',
        spacing: 'Medium',
        width: 'Contained',
        componentsCollection: {
          items: [trustTeam('tt-3', 'Two Column', undefined, undefined, undefined, team.slice(0, 4))]
        }
      },
      {
        // Stacked Cards on the dark band, with the per-member link filled in —
        // card chrome and link ink are both brand-on-brand here.
        sys: { id: 'sec-tt-cards' },
        title: 'Team, stacked cards, dark surface',
        surface: 'Dark',
        spacing: 'Large',
        width: 'Contained',
        componentsCollection: {
          items: [trustTeam('tt-4', 'Stacked Cards', 'Care from', 'named clinicians', undefined, teamWithLinks)]
        }
      },
      {
        sys: { id: 'sec-tt-three-col' },
        title: 'Team, three column, dark surface',
        surface: 'Dark',
        spacing: 'Medium',
        width: 'Contained',
        componentsCollection: {
          items: [trustTeam('tt-5', 'Three Column', 'Three across,', 'on the dark band', undefined, team.slice(0, 6))]
        }
      },
      {
        // Media / Multicolumn, "Number": Columns with the step badges on and
        // item media off. The badges make the list an <ol>.
        sys: { id: 'sec-mm-number' },
        title: 'Multicolumn, numbered steps',
        surface: 'White',
        spacing: 'Large',
        width: 'Contained',
        componentsCollection: {
          items: [mediaMulticolumn('mm-1', 'Columns', 'Three nights,', 'one answer', steps, {
            eyebrow: 'How it works',
            stepNumbers: true,
            itemMedia: false,
            columns: 3,
            subhead: 'The subhead slot is drawn but switched off in every Figma frame, so this is where it is exercised.'
          })]
        }
      },
      {
        // "Media": the same three columns with their illustrations on and the
        // badges off.
        sys: { id: 'sec-mm-media' },
        title: 'Multicolumn, media columns',
        surface: 'Light Grey',
        spacing: 'Medium',
        width: 'Contained',
        componentsCollection: {
          items: [mediaMulticolumn('mm-2', 'Columns', 'What we look at,', 'and why', columns, {
            itemMedia: true,
            columns: 3
          })]
        }
      },
      {
        // "Number + Media": both item flags on at once. Figma draws it, and no
        // other entry produces this DOM — an <ol> whose items carry both a step
        // badge and an image, where the badge overlaps the image top at mobile
        // (margin-top: -32px) and clears it at desktop. The renderer branch and
        // that stacking context were previously only reachable by forcing the
        // class combination in a browser, which verifies the CSS but not the
        // markup.
        sys: { id: 'sec-mm-number-media' },
        title: 'Multicolumn, numbered with media',
        surface: 'White',
        spacing: 'Medium',
        width: 'Contained',
        componentsCollection: {
          items: [mediaMulticolumn('mm-7', 'Columns', 'Numbered steps,', 'with the artwork on', columns, {
            eyebrow: 'Your first week',
            stepNumbers: true,
            itemMedia: true,
            columns: 3
          })]
        }
      },
      {
        // "Full Image Cards": Cards at FOUR across, which is the grid rather than
        // the rail — `rail` is derived from columns === 3, so the same
        // presentation changes mechanism on a column count. That makes this the
        // entry that proves the controls markup is correctly absent here, and the
        // only one that exercises the 1/1 crop.
        sys: { id: 'sec-mm-full-image-cards' },
        title: 'Multicolumn, full image cards',
        surface: 'Light Grey',
        spacing: 'Medium',
        width: 'Contained',
        componentsCollection: {
          items: [mediaMulticolumn('mm-8', 'Cards', 'Four across,', 'square crops', cards, {
            itemMedia: true,
            columns: 4
          })]
        }
      },
      {
        // "Media Cards": Cards at three across, which is the derived rail — a
        // grid on desktop, a swipeable track with dots on a phone.
        sys: { id: 'sec-mm-cards' },
        title: 'Multicolumn, media cards',
        surface: 'Brand Tint',
        spacing: 'Medium',
        width: 'Contained',
        componentsCollection: {
          items: [mediaMulticolumn('mm-3', 'Cards', 'Conditions we treat,', 'in plain language', columns, {
            itemMedia: true,
            columns: 3
          })]
        }
      },
      {
        // "Content Cards": Cards with media off at two across, the one
        // presentation Figma draws a button on. Blue then orange, by position.
        sys: { id: 'sec-mm-content-cards' },
        title: 'Multicolumn, content cards',
        surface: 'White',
        spacing: 'Medium',
        width: 'Contained',
        componentsCollection: {
          items: [mediaMulticolumn('mm-4', 'Cards', 'Talk to someone', 'who reads studies', contentCards, {
            itemMedia: false,
            columns: 2
          })]
        }
      },
      {
        // "Framed Image Cards" on the dark band: the gradient-backed media slot
        // is brand-on-brand here, which is where it fails if the frame does not
        // invert with the surface.
        sys: { id: 'sec-mm-framed-dark' },
        title: 'Multicolumn, framed cards, dark surface',
        surface: 'Dark',
        spacing: 'Large',
        width: 'Contained',
        componentsCollection: {
          items: [mediaMulticolumn('mm-5', 'Framed Cards', 'On the dark band,', 'the frames invert', cards, {
            eyebrow: 'Discover',
            itemMedia: true,
            columns: 4
          })]
        }
      },
      {
        // Carousel on the dark band: a rail at both viewports, so the arrows,
        // the dots and their chevrons are all drawn on brand here.
        sys: { id: 'sec-mm-carousel-dark' },
        title: 'Multicolumn, carousel, dark surface',
        surface: 'Dark',
        spacing: 'Medium',
        width: 'Contained',
        componentsCollection: {
          items: [mediaMulticolumn('mm-6', 'Carousel', 'Swipe through', 'the whole library', carouselCards, {
            itemMedia: true,
            columns: 4
          })]
        }
      },
      {
        // Media / Content+Media, the field defaults: image right, plain copy.
        sys: { id: 'sec-mcm-right-plain' },
        title: 'Content and media, media right, plain',
        surface: 'White',
        spacing: 'Large',
        width: 'Contained',
        componentsCollection: {
          items: [mediaContentMedia('mcm-1', 'Media Right', 'Plain', 'Sleep medicine,', 'without the waiting room',
            richTextBody(
              ['A board-certified physician reads every study we score, and the report says what it found rather than what it would like to sell you.'],
              ['No clinic visit and no overnight stay.', 'Results in about forty-eight hours.', 'A real clinician on the follow-up call.']
            ),
            { eyebrow: 'Our philosophy', ctaLabel: 'Start your sleep study', ctaUrl: '/start' })]
        }
      },
      {
        // Media Left: the image swaps sides on desktop and the copy still leads
        // the DOM, so the reading order does not move.
        sys: { id: 'sec-mcm-left-plain' },
        title: 'Content and media, media left, plain',
        surface: 'Light Grey',
        spacing: 'Medium',
        width: 'Contained',
        componentsCollection: {
          items: [mediaContentMedia('mcm-2', 'Media Left', 'Plain', 'The same section,', 'mirrored',
            richTextBody(['Media Left touches flex-direction and nothing else, so the two axes compose rather than multiply.']),
            {})]
        }
      },
      {
        // Block Style: Feature with the image LEFT — the pairing Figma actually
        // draws (frame 2316:5502): title/xl 48/54 desktop, an upright 360x446
        // crop and an 80px row gap. Figma draws it on a 1040px well; the wrapper
        // offers only 960 Contained, so this renders narrower by design — see
        // 48_mediaContentMediaBlockStyle.js.
        sys: { id: 'sec-mcm-left-feature' },
        title: 'Content and media, feature, media left',
        surface: 'White',
        spacing: 'Large',
        width: 'Contained',
        componentsCollection: {
          items: [mediaContentMedia('mcm-5', 'Media Left', 'Plain', 'A bigger heading,', 'and an upright image',
            richTextBody(['Feature is the treatment Figma bakes into its Media Left frame. Splitting it off the position field is what lets it appear on either side.']),
            { eyebrow: 'Feature', blockStyle: 'Feature' })]
        }
      },
      {
        // Feature with the image RIGHT — a combination Figma never drew, and
        // therefore the one worth having in the fixture: it only exists because
        // `blockStyle` and `mediaPosition` were separated, so it is the direct
        // test of whether the two axes really compose. Dark surface as well, to
        // catch the 48/54 heading against the band's accent.
        sys: { id: 'sec-mcm-right-feature-dark' },
        title: 'Content and media, feature, media right, dark surface',
        surface: 'Dark',
        spacing: 'Large',
        width: 'Contained',
        componentsCollection: {
          items: [mediaContentMedia('mcm-6', 'Media Right', 'Plain', 'Feature on the right,', 'which Figma never drew',
            richTextBody(['The two axes are independent, so prominence and side compose freely. Nothing in the design language forbids this; there simply was no frame for it.']),
            { blockStyle: 'Feature', ctaLabel: 'Book a consult', ctaUrl: '/consult' })]
        }
      },
      {
        // Stylized Card: the copy moves into a tinted panel, the gradient rule
        // appears under the heading, and the bold-led rows become feature rows.
        sys: { id: 'sec-mcm-right-card' },
        title: 'Content and media, media right, stylized card',
        surface: 'Brand Tint',
        spacing: 'Medium',
        width: 'Contained',
        componentsCollection: {
          items: [mediaContentMedia('mcm-3', 'Media Right', 'Stylized Card', 'Everything included,', 'nothing hidden',
            richTextBody([], [], [
              ['Physician-scored', 'A sleep physician reads and signs your study.'],
              ['Insurance checked first', 'We confirm your benefits before anything ships.'],
              ['Equipment that fits', 'Mask fitting is part of the service, not an upsell.'],
              ['Follow-up included', 'Usage data comes back automatically for ninety days.']
            ]),
            { ctaLabel: 'See what is included', ctaUrl: '/included' })]
        }
      },
      {
        // Stylized Card on the dark band: the panel tint, the gradient rule and
        // the row markers are all brand-on-brand here.
        sys: { id: 'sec-mcm-left-card-dark' },
        title: 'Content and media, media left, stylized card, dark surface',
        surface: 'Dark',
        spacing: 'Large',
        width: 'Contained',
        componentsCollection: {
          items: [mediaContentMedia('mcm-4', 'Media Left', 'Stylized Card', 'On the dark band,', 'the card inverts',
            richTextBody(
              ['The panel, the rule under the heading and the row markers all read the section accent rather than naming the brand ink.'],
              [],
              [
                ['Panel surface', 'Tinted against the band it sits on, not against white.'],
                ['Gradient rule', 'Drawn by the stylesheet and announced by nothing.']
              ]
            ),
            { eyebrow: 'Inverted', ctaLabel: 'Read the method', ctaUrl: '/method' })]
        }
      },
      {
        // Media / Video, Centered with a hosted file: real <video controls>, a
        // captions track, and the corner lockup only this treatment draws.
        sys: { id: 'sec-mv-centered' },
        title: 'Video, centered, hosted file',
        surface: 'White',
        spacing: 'Large',
        width: 'Contained',
        componentsCollection: {
          items: [mediaVideo('mv-1', 'Centered', 'See a study', 'from start to finish', {
            eyebrow: 'Watch',
            subhead: 'Two minutes, from the box arriving to the report landing in your inbox.',
            posterImage: posterAsset('A recorder on a bedside table'),
            videoAsset: { url: 'https://videos.example.com/sleep-study.mp4', contentType: 'video/mp4' },
            captionsFile: { url: 'https://videos.example.com/sleep-study.en.vtt' },
            videoTitle: 'How a home sleep study works',
            badgeImage: badgeAsset()
          })]
        }
      },
      {
        // Centered from an embed URL: no captions file is possible, so the
        // transcript is what makes the entry complete, and the player is the
        // no-JavaScript facade rather than an iframe.
        sys: { id: 'sec-mv-centered-embed' },
        title: 'Video, centered, third-party embed',
        surface: 'Brand Tint',
        spacing: 'Medium',
        width: 'Contained',
        componentsCollection: {
          items: [mediaVideo('mv-2', 'Centered', 'The same treatment,', 'behind a facade', {
            posterImage: posterAsset('A physician reviewing a scored study'),
            embedUrl: 'https://player.example.com/embed/how-it-works?autoplay=0&rel=0',
            videoTitle: 'How we score a study',
            transcript: 'Dr. Raman: The recorder captures airflow, effort and oxygen saturation.\nNarrator: Those three signals are what the score is built from.'
          })]
        }
      },
      {
        // Gallery: posters and sources come from the JSON field rather than
        // linked entries, and the two invalid rows at the end are dropped.
        sys: { id: 'sec-mv-gallery' },
        title: 'Video, gallery',
        surface: 'Light Grey',
        spacing: 'Medium',
        width: 'Contained',
        componentsCollection: {
          items: [mediaVideo('mv-3', 'Gallery', 'Everything we', 'have explained', { galleryVideos })]
        }
      },
      {
        // Gallery on the dark band: four facades, four play badges and the
        // transcript disclosures, all brand-on-brand.
        sys: { id: 'sec-mv-gallery-dark' },
        title: 'Video, gallery, dark surface',
        surface: 'Dark',
        spacing: 'Medium',
        width: 'Contained',
        componentsCollection: {
          items: [mediaVideo('mv-4', 'Gallery', 'The same grid,', 'inverted', { galleryVideos })]
        }
      },
      {
        // Testimonial on the dark band: a 9:16 player beside the header at
        // desktop and under it on a phone.
        sys: { id: 'sec-mv-testimonial-dark' },
        title: 'Video, testimonial, dark surface',
        surface: 'Dark',
        spacing: 'Large',
        width: 'Contained',
        componentsCollection: {
          items: [mediaVideo('mv-5', 'Testimonial', 'In their own', 'words', {
            eyebrow: 'Patient story',
            subhead: 'Marcus stopped waking up at three in the morning six weeks after his study.',
            posterImage: portraitPosterAsset('Marcus talking to camera'),
            embedUrl: 'https://player.example.com/embed/marcus',
            videoTitle: 'Marcus on his first month',
            transcript: 'Marcus: I had told myself for years that I just was not a good sleeper.\nMarcus: It turned out I stopped breathing forty times an hour.'
          })]
        }
      },
      {
        // Text / List, Numbers: an <ol> whose numerals are its own pills. The
        // section draws no heading of its own, which is why a
        // textHeaderSubhead entry normally sits above it in the same Section.
        sys: { id: 'sec-tl-numbers' },
        title: 'List, numbered rows',
        surface: 'White',
        spacing: 'Large',
        width: 'Contained',
        componentsCollection: {
          items: [textList('tl-1', 'Numbers', listRows)]
        }
      },
      {
        // Icons: a <ul>, the same rows with the artwork in the marker box.
        sys: { id: 'sec-tl-icons' },
        title: 'List, icon rows',
        surface: 'Light Grey',
        spacing: 'Medium',
        width: 'Contained',
        componentsCollection: {
          items: [textList('tl-2', 'Icons', listRows.slice(0, 3))]
        }
      },
      {
        // The numbered pill carries its own fill, so on the dark band it is the
        // fill that has to hold up against Primary/80 rather than the ink.
        sys: { id: 'sec-tl-numbers-dark' },
        title: 'List, numbered rows, dark surface',
        surface: 'Dark',
        spacing: 'Large',
        width: 'Contained',
        componentsCollection: {
          items: [textList('tl-3', 'Numbers', listRows)]
        }
      },
      {
        // The icons are stroked in currentColor, so this is where an icon that
        // failed to invert with the surface disappears.
        sys: { id: 'sec-tl-icons-dark' },
        title: 'List, icon rows, dark surface',
        surface: 'Dark',
        spacing: 'Medium',
        width: 'Contained',
        componentsCollection: {
          items: [textList('tl-4', 'Icons', listRows.slice(1))]
        }
      },
      {
        // Text / Comparison, Versus: two facing panels with the VS between
        // them, the first column highlighted.
        sys: { id: 'sec-cmp-versus' },
        title: 'Comparison, versus',
        surface: 'White',
        spacing: 'Large',
        width: 'Contained',
        componentsCollection: {
          items: [textComparison('cmp-1', 'Versus', 'Better sleep starts', 'here', versusTable, {
            subhead: 'The same study, read by a physician, without the overnight stay.'
          })]
        }
      },
      {
        // The highlighted panel's tint is drawn against the band it sits on, so
        // this is the brand-on-brand case for Versus.
        sys: { id: 'sec-cmp-versus-dark' },
        title: 'Comparison, versus, dark surface',
        surface: 'Dark',
        spacing: 'Large',
        width: 'Contained',
        componentsCollection: {
          items: [textComparison('cmp-2', 'Versus', 'Two ways to test,', 'one of them at home', versusTable, {
            subhead: 'The gradient heading run and the panel tint both have to hold up against Primary/80.'
          })]
        }
      },
      {
        // Cards: the same two columns as summary cards, with an icon above each
        // title and the cell values as a dotted list. `state` is not drawn.
        sys: { id: 'sec-cmp-cards' },
        title: 'Comparison, cards',
        surface: 'Light Grey',
        spacing: 'Large',
        width: 'Contained',
        componentsCollection: {
          items: [textComparison('cmp-3', 'Cards', 'Compare the', 'two paths', versusTable, {
            subhead: 'Cards reads the column summary line, which the other three presentations ignore.',
            columnImages: [iconAsset(), iconAsset()]
          })]
        }
      },
      {
        sys: { id: 'sec-cmp-cards-dark' },
        title: 'Comparison, cards, dark surface',
        surface: 'Dark',
        spacing: 'Large',
        width: 'Contained',
        componentsCollection: {
          items: [textComparison('cmp-4', 'Cards', 'The same cards,', 'on the dark band', versusTable, {
            columnImages: [iconAsset(), iconAsset()]
          })]
        }
      },
      {
        // Descriptive Table: a real <table>, an icon and a short value in every
        // cell, and the row labels drawn as <th scope="row">.
        sys: { id: 'sec-cmp-descriptive' },
        title: 'Comparison, descriptive table',
        surface: 'Brand Tint',
        spacing: 'Medium',
        width: 'Contained',
        componentsCollection: {
          items: [textComparison('cmp-5', 'Descriptive Table', 'What you get', 'either way', versusTable, {
            subhead: 'The table presentations are the only ones that draw the row labels.'
          })]
        }
      },
      {
        // Simple Table: icon-only, four columns, the first headed by a logo whose
        // asset carries no description — so its alt falls back to the column
        // label. This is also the only presentation that dresses "partly".
        sys: { id: 'sec-cmp-simple' },
        title: 'Comparison, simple table',
        surface: 'White',
        spacing: 'Large',
        width: 'Contained',
        componentsCollection: {
          items: [textComparison('cmp-6', 'Simple Table', 'How we compare', 'across the market', simpleTable, {
            subhead: 'Four columns is the widest grid drawn, and the point at which the table starts to scroll on a phone.',
            columnImages: [logoAsset()]
          })]
        }
      },
      {
        sys: { id: 'sec-cmp-simple-dark' },
        title: 'Comparison, simple table, dark surface',
        surface: 'Dark',
        spacing: 'Large',
        width: 'Contained',
        componentsCollection: {
          items: [textComparison('cmp-7', 'Simple Table', 'The same matrix,', 'inverted', simpleTable, {
            columnImages: [logoAsset()]
          })]
        }
      },
      {
        // Navigation / Page Nav, Banner: the gradient band paints itself, so the
        // parent section is Full Bleed with no vertical spacing — that is what
        // reproduces the Figma frame rather than a band inside a band.
        sys: { id: 'sec-npn-banner' },
        title: 'Page nav, banner',
        surface: 'White',
        spacing: 'None',
        width: 'Full Bleed',
        componentsCollection: {
          items: [navigationPageNav('npn-1', 'Banner', pageNavLinks, {
            heading: 'Sleep Health & Education',
            navLabel: 'Sleep health topics'
          })]
        }
      },
      {
        // Pills, and the heading filled in even though this presentation draws
        // none — the field is ignored here rather than rendered. The edge-case
        // list is what proves the cap and the same-page rule.
        sys: { id: 'sec-npn-pills' },
        title: 'Page nav, pills',
        surface: 'Light Grey',
        spacing: 'None',
        width: 'Full Bleed',
        componentsCollection: {
          items: [navigationPageNav('npn-2', 'Pills', pageNavLinksEdge, {
            heading: 'Ignored by the pills bar',
            navLabel: 'Jump to a section'
          })]
        }
      },
      {
        // Banner on the dark band: the gradient is the band on every surface, so
        // the heading and both chip colours are stated above the wrapper's dark
        // overrides. This is where a chip repainted by
        // `.sd-section--dark a:not(.sd-button)` would show.
        sys: { id: 'sec-npn-banner-dark' },
        title: 'Page nav, banner, dark surface',
        surface: 'Dark',
        spacing: 'None',
        width: 'Full Bleed',
        componentsCollection: {
          items: [navigationPageNav('npn-3', 'Banner', pageNavLinks, {
            heading: 'The same band, on Primary/80',
            navLabel: 'Sleep health topics, dark band'
          })]
        }
      },
      {
        // Pills on the dark band: the white pill buttons and the orange current
        // pill are both brand-on-brand here, and so is the bar's own translucent
        // surface and its near-invisible rule.
        sys: { id: 'sec-npn-pills-dark' },
        title: 'Page nav, pills, dark surface',
        surface: 'Dark',
        spacing: 'None',
        width: 'Full Bleed',
        componentsCollection: {
          items: [navigationPageNav('npn-4', 'Pills', pageNavLinks, {
            navLabel: 'Jump to a section, dark band'
          })]
        }
      },
      {
        // Promotion / CTA Banner, Simple: the drawn arrangement — White, Small
        // spacing and Full Bleed, because the pill caps itself at 1120px, wider
        // than the container. A tel: URL, which is what draws the phone glyph.
        sys: { id: 'sec-pcb-simple' },
        title: 'CTA banner, simple',
        surface: 'White',
        spacing: 'Small',
        width: 'Full Bleed',
        componentsCollection: {
          items: [promotionCtaBanner('pcb-1', 'Simple',
            'Not sure if snoring could mean sleep apnea?', '1 (877) 445-1735', 'tel:18774451735')]
        }
      },
      {
        // Simple with an internal path: no handset, because the icon is derived
        // from the destination rather than picked by an editor.
        sys: { id: 'sec-pcb-simple-quiz' },
        title: 'CTA banner, simple, no icon',
        surface: 'Light Grey',
        spacing: 'Small',
        width: 'Full Bleed',
        componentsCollection: {
          items: [promotionCtaBanner('pcb-2', 'Simple',
            'Two minutes is enough to know whether a study is worth booking.',
            'Take the sleep quiz', '/sleep-quiz')]
        }
      },
      {
        // Multi Text, all three copy runs filled: the required message becomes
        // the small bold title, the offer line carries Gradient 6, and the
        // footnote is the small print.
        sys: { id: 'sec-pcb-multi' },
        title: 'CTA banner, multi text',
        surface: 'White',
        spacing: 'Small',
        width: 'Full Bleed',
        componentsCollection: {
          items: [promotionCtaBanner('pcb-3', 'Multi Text',
            'Limited-time sleep savings', 'Sign Up and Save', '/offers', {
              highlight: '15% OFF site wide + $25 credit',
              footnote: '*Exclusions apply'
            })]
        }
      },
      {
        // Simple on the dark band. Figma never draws it there, so the panel drops
        // to Primary/100 rather than vanishing into the Primary/80 band — this is
        // the brand-on-brand case that decision exists for.
        sys: { id: 'sec-pcb-simple-dark' },
        title: 'CTA banner, simple, dark surface',
        surface: 'Dark',
        spacing: 'Small',
        width: 'Full Bleed',
        componentsCollection: {
          items: [promotionCtaBanner('pcb-4', 'Simple',
            'On the dark band the panel darkens instead of disappearing.',
            '1 (877) 445-1735', 'tel:18774451735')]
        }
      },
      {
        // Multi Text on the dark band, with the footnote omitted: the panel
        // restates --sd-section-accent, so the gradient offer line's fallback is
        // checked here rather than reading the band's own Primary/80.
        sys: { id: 'sec-pcb-multi-dark' },
        title: 'CTA banner, multi text, dark surface',
        surface: 'Dark',
        spacing: 'Small',
        width: 'Full Bleed',
        componentsCollection: {
          items: [promotionCtaBanner('pcb-5', 'Multi Text',
            'The same panel, inverted', 'Sign Up and Save', '/offers', {
              highlight: 'Gradient 6 over Primary/100'
            })]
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
