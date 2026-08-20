// =============================================================================
// Section wrapper
// =============================================================================
//
// Every page is an ordered list of `section` entries, and each one carries the
// layout choices that surround its content: surface colour, vertical spacing,
// width, and an optional background image. The content itself comes from the
// entries linked in its `components` field, rendered by the registry.
//
// The enum values below are the editorial vocabulary from
// contentful-migrations/23_section.js. They are deliberately not CSS — an editor
// picks "Light Grey" and "Large", not a hex and a pixel value. Unknown values
// fall back to the default rather than emitting a class with no styles.
//
// =============================================================================

import { attrs, classNames, escapeHtml, inspect, variant } from '../html.js'
import { renderComponent } from './registry.js'

const SURFACES = {
  White: 'white',
  'Light Grey': 'light',
  'Brand Tint': 'brand',
  Dark: 'dark'
}

const SPACING = {
  None: 'none',
  Small: 'small',
  Medium: 'medium',
  Large: 'large',
  XLarge: 'xlarge'
}

const WIDTHS = {
  Contained: 'contained',
  'Full Bleed': 'full'
}

// `variant` rather than `map[value] || fallback`. The plain form reads the
// prototype chain, so `surface: 'constructor'` returned a function instead of
// undefined, the `||` never fired, and this — the wrapper every section on every
// page goes through — emitted
// `class="sd-section sd-section--function Object() { [native code] } …"`,
// injecting spaces and braces into a class attribute without passing
// safeClassList. See the note on `variant` in ../html.js.
const modifier = variant

export function renderSection (section, ctx) {
  const id = section.sys?.id

  const children = (section.componentsCollection?.items || [])
    .filter(Boolean)
    .map((item) => renderComponent(item, ctx))
    .filter(Boolean)
    .join('')

  // A section whose components all failed to render would otherwise leave an
  // empty band of padding and background on the page.
  if (!children) return ''

  const surface = modifier(SURFACES, section.surface, 'White')
  const spacing = modifier(SPACING, section.spacing, 'Medium')
  const width = modifier(WIDTHS, section.width, 'Contained')

  const classes = classNames(
    'sd-section',
    `sd-section--${surface}`,
    `sd-section--space-${spacing}`,
    section.backgroundImage?.url && 'sd-section--has-background'
  )

  // A background image is content, not decoration, so it is an <img> with the
  // asset's own description as alt text rather than a CSS background — that way
  // it is responsive, lazy-loadable and sized, and cannot cause layout shift.
  const background = section.backgroundImage?.url
    ? `<img class="sd-section__background" ${attrs({
      src: section.backgroundImage.url,
      alt: section.backgroundImage.description || '',
      width: section.backgroundImage.width,
      height: section.backgroundImage.height,
      loading: 'lazy',
      decoding: 'async'
    }).trim()}>`
    : ''

  const inner = width === 'full'
    ? `<div class="sd-section__inner sd-section__inner--full">${children}</div>`
    : `<div class="sd-section__inner sd-container">${children}</div>`

  // aria-label rather than a visually hidden heading: the section title is an
  // editorial label, not necessarily a heading in the document outline, and a
  // <section> needs an accessible name to be announced as a landmark at all.
  return `<section class="${classes}"${attrs({
    id: id,
    'aria-label': section.title || null
  })}${inspect(id, 'components')}>${background}${inner}</section>`
}

export function renderSections (sections, ctx) {
  return (sections || [])
    .filter(Boolean)
    .map((section) => renderSection(section, ctx))
    .join('')
}

export { escapeHtml }
