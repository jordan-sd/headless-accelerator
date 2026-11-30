// =============================================================================
// Chrome icons
// =============================================================================
//
// Inline SVG glyphs for the header and footer, exported from the SD Library
// Figma file with `node scripts/figma.js image <id> --format svg` and cleaned:
// every fill is `currentColor` so a glyph takes its colour from the control it
// sits in, and the clip-path wrappers Figma emits are gone, because an
// inlined `id="clip0_…"` would collide the second time the same icon appears
// on a page.
//
// Inline rather than <img>: an <img> takes nothing from `currentColor`, which is
// the defect AGENTS.md records for the editor-supplied section icons.
//
// Every glyph is decorative — `aria-hidden` and unfocusable — because the
// control carrying it supplies the accessible name as visually hidden text.
// These strings are static and contain no author input, which is the only
// reason they may be interpolated without escaping.
//
// Each entry is the viewBox Figma exported (at 2x) plus the size the glyph is
// drawn at in the Figma frame. Width and height are rendered as attributes so a
// glyph holds its box before the stylesheet arrives.
//
// =============================================================================

const glyph = ({ viewBox, width, height, paths }, className) =>
  `<svg class="${className}" width="${width}" height="${height}" viewBox="${viewBox}" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${paths}</svg>`

// -- Social
//
// Figma: Global / Footer, Social row. Facebook is a bare vector (9.5x16) in its
// 34px button; X is a 16x16 frame; YouTube, Instagram and TikTok each sit in a
// 22.67px "Social / *" frame, which is what their exports describe.
const SOCIAL = {
  // 2316:2523
  facebook: {
    viewBox: '0 0 20 32',
    width: 10,
    height: 16,
    paths: '<path d="M14.8698 5.71429H19.0476V1.14286C19.0476 1.14286 15.4959 0 12.1664 0C5.95048 0 3.80953 3.42972 3.80953 8.25829V11.4286H0V17.1429H3.80953V32H11.4286V17.1429H17.7778L19.0476 11.4286H11.4286V7.77829C11.4286 6.23429 12.4089 5.71429 14.8698 5.71429Z" fill="currentColor"/>'
  },
  // 5639:4056
  x: {
    viewBox: '0 0 32 32',
    width: 16,
    height: 16,
    paths: '<path d="M25.2 1.5H30.108L19.388 13.784L32 30.5H22.126L14.392 20.36L5.542 30.5H0.632L12.098 17.36L0 1.5H10.126L17.116 10.766L25.2 1.5ZM23.48 27.556H26.2L8.646 4.29H5.73L23.48 27.556Z" fill="currentColor"/>'
  },
  // 2316:2532
  youtube: {
    viewBox: '0 0 46 46',
    width: 23,
    height: 23,
    paths: '<path d="M23.0012 6.1319C16.5827 6.1319 8.25188 7.7401 8.25188 7.7401L8.23092 7.76406C5.30758 8.23159 3.0679 10.7436 3.0679 13.7986V22.9986V23.0016V32.1986V32.2016C3.07075 33.6606 3.59363 35.0708 4.54266 36.179C5.49168 37.2872 6.80468 38.0208 8.24589 38.248L8.25188 38.257C8.25188 38.257 16.5827 39.8682 23.0012 39.8682C29.4198 39.8682 37.7506 38.257 37.7506 38.257L37.7536 38.254C39.1963 38.0272 40.5108 37.2931 41.4606 36.1836C42.4104 35.0741 42.933 33.662 42.9346 32.2016V32.1986V23.0016V22.9986V13.7986C42.9324 12.339 42.4099 10.9281 41.4608 9.81927C40.5117 8.71045 39.1983 7.97642 37.7566 7.74908L37.7506 7.7401C37.7506 7.7401 29.4198 6.1319 23.0012 6.1319ZM18.4012 15.9428L30.6679 22.9986L18.4012 30.0543V15.9428Z" fill="currentColor"/>'
  },
  // 2316:2535
  instagram: {
    viewBox: '0 0 46 46',
    width: 23,
    height: 23,
    paths: '<path fill-rule="evenodd" clip-rule="evenodd" d="M3.9518 10.0622C3.9518 6.68805 6.68706 3.95279 10.0612 3.95279H35.9362C39.3103 3.95279 42.0455 6.68805 42.0455 10.0622V35.9372C42.0455 39.3113 39.3103 42.0465 35.9362 42.0465H10.0612C6.68706 42.0465 3.9518 39.3113 3.9518 35.9372V10.0622ZM10.0612 7.54654C8.67184 7.54654 7.54555 8.67283 7.54555 10.0622V35.9372C7.54555 37.3265 8.67184 38.4528 10.0612 38.4528H35.9362C37.3255 38.4528 38.4518 37.3265 38.4518 35.9372V10.0622C38.4518 8.67283 37.3255 7.54654 35.9362 7.54654H10.0612Z" fill="currentColor"/>' +
      '<path fill-rule="evenodd" clip-rule="evenodd" d="M22.9987 30.1872C26.9682 30.1872 30.1862 26.9692 30.1862 22.9997C30.1862 19.0301 26.9682 15.8122 22.9987 15.8122C19.0291 15.8122 15.8112 19.0301 15.8112 22.9997C15.8112 26.9692 19.0291 30.1872 22.9987 30.1872ZM22.9987 33.7809C28.953 33.7809 33.7799 28.954 33.7799 22.9997C33.7799 17.0453 28.953 12.2184 22.9987 12.2184C17.0444 12.2184 12.2174 17.0453 12.2174 22.9997C12.2174 28.954 17.0444 33.7809 22.9987 33.7809Z" fill="currentColor"/>' +
      '<path d="M35.9362 12.2184C35.9362 13.4093 34.9708 14.3747 33.7799 14.3747C32.5891 14.3747 31.6237 13.4093 31.6237 12.2184C31.6237 11.0276 32.5891 10.0622 33.7799 10.0622C34.9708 10.0622 35.9362 11.0276 35.9362 12.2184Z" fill="currentColor"/>'
  },
  // 2316:2539
  tiktok: {
    viewBox: '0 0 46 46',
    width: 23,
    height: 23,
    paths: '<path d="M37.4595 19.6246C37.7572 19.6246 38.0511 19.6067 38.3411 19.5799V13.6127C33.7105 13.2805 30.0062 9.65924 29.5232 5.07074H24.3916C24.3916 5.07074 24.338 29.9861 24.338 30.1075C24.338 33.1793 21.6252 35.5994 18.5535 35.5994C15.4817 35.5994 12.9926 33.1103 12.9926 30.0385C12.9926 26.9667 15.4817 24.4776 18.5535 24.4776C18.7245 24.4776 18.8899 24.5002 19.0554 24.5229C19.1124 24.5307 19.1695 24.5385 19.2269 24.5453V19.1761C19.1737 19.1728 19.1207 19.1691 19.0677 19.1654C18.8973 19.1535 18.7269 19.1416 18.5535 19.1416C12.5364 19.1416 7.65786 24.0202 7.65786 30.0372C7.65786 36.0543 12.5364 40.9328 18.5535 40.9328C24.5705 40.9328 29.4491 36.0543 29.4491 30.0372V15.2955C31.1626 17.9009 34.1079 19.6246 37.4595 19.6246Z" fill="currentColor"/>'
  }
}

// `twitter` is an alias: editors who set the menu up before the rebrand will
// have typed it, and the platform's own mark is now X.
const SOCIAL_ALIASES = { twitter: 'x' }

// Returns the icon key for an editor-supplied class list, or null. Matching is
// against an allowlist, so nothing an editor types reaches a lookup on a plain
// object's prototype chain.
export function socialIconKey (classList) {
  const tokens = String(classList || '').toLowerCase().split(/\s+/)
  for (const token of tokens) {
    const key = Object.hasOwn(SOCIAL_ALIASES, token) ? SOCIAL_ALIASES[token] : token
    if (Object.hasOwn(SOCIAL, key)) return key
  }
  return null
}

export function socialIcon (key, className) {
  return Object.hasOwn(SOCIAL, key) ? glyph(SOCIAL[key], className) : ''
}

// -- Interface

// Figma component 16:808 (instance 2316:2520), 20x20.
const ARROW_RIGHT = {
  viewBox: '0 0 40 40',
  width: 20,
  height: 20,
  paths: '<path fill-rule="evenodd" clip-rule="evenodd" d="M25.5719 8.21489L36.1785 18.8215C36.8294 19.4724 36.8294 20.5276 36.1785 21.1785L25.5719 31.7851C24.921 32.436 23.8658 32.436 23.2149 31.7851C22.564 31.1342 22.564 30.079 23.2149 29.4281L30.9763 21.6667H4.16667C3.24619 21.6667 2.5 20.9205 2.5 20C2.5 19.0795 3.24619 18.3333 4.16667 18.3333H30.9763L23.2149 10.5719C22.564 9.92103 22.564 8.86576 23.2149 8.21489C23.8658 7.56401 24.921 7.56401 25.5719 8.21489Z" fill="currentColor"/>'
}

// Figma component 4:1430 (instance 2316:2456), 24x24, pointing down.
const CHEVRON_DOWN = {
  viewBox: '0 0 48 48',
  width: 24,
  height: 24,
  paths: '<path fill-rule="evenodd" clip-rule="evenodd" d="M6.67129 14.5052C7.49686 13.7714 8.761 13.8457 9.49484 14.6713L24 30.9896L38.5052 14.6713C39.239 13.8457 40.5032 13.7714 41.3288 14.5052C42.1543 15.239 42.2287 16.5032 41.4948 17.3287L25.4948 35.3287C25.1153 35.7557 24.5713 36 24 36C23.4287 36 22.8847 35.7557 22.5052 35.3287L6.5052 17.3287C5.77137 16.5032 5.84573 15.239 6.67129 14.5052Z" fill="currentColor"/>'
}

export const arrowRight = (className) => glyph(ARROW_RIGHT, className)
export const chevronDown = (className) => glyph(CHEVRON_DOWN, className)
