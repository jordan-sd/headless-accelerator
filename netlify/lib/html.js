// =============================================================================
// HTML string helpers
// =============================================================================
//
// Everything rendered by this project is built by string concatenation from
// Contentful fields, which are author-supplied. These are the only sanctioned
// ways to get a value into markup. There are no exceptions and no "trusted"
// fields — a trusted field is one an editor can change.
//
// Pure functions with no platform dependencies, so they run identically in a
// Netlify edge function (Deno) and in Node for the fixture renderer and tests.
//
// =============================================================================

const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }

export function escapeHtml (value) {
  if (value === null || value === undefined) return ''
  return String(value).replace(/[&<>"']/g, (char) => HTML_ESCAPES[char])
}

// Rejects script-bearing schemes, then escapes.
const BLOCKED_URL_SCHEMES = ['javascript', 'data', 'vbscript']

export function safeUrl (value) {
  const raw = String(value === null || value === undefined ? '' : value).trim()
  if (!raw) return '#'
  if (raw.includes(':')) {
    // Browsers ignore whitespace and control characters inside a scheme, so
    // strip everything that is not a scheme character before comparing.
    const scheme = raw.split(':')[0].replace(/[^A-Za-z0-9.+-]/g, '').toLowerCase()
    if (BLOCKED_URL_SCHEMES.includes(scheme)) return '#'
  }
  return escapeHtml(raw)
}

// Allowlist of class-name characters, for the free-form cssClass field on menu
// items. `@` and `:` are kept because they are legal in class names and editors
// may already be relying on them.
export function safeClassList (value) {
  return String(value || '').replace(/[^A-Za-z0-9 _@:.-]/g, '').trim()
}

// Joins class names, dropping anything falsy so callers can pass conditionals
// inline: classNames('a', isOpen && 'a--open').
export function classNames (...names) {
  return names.filter(Boolean).join(' ')
}

// Renders an attribute map, skipping null/undefined/false so a caller can write
// attrs({ 'aria-current': isCurrent && 'page' }). `true` renders as a bare
// boolean attribute. Values are always escaped; keys are allowlisted, because an
// attribute name is a place escaping cannot save you.
export function attrs (map) {
  return Object.entries(map)
    .filter(([, value]) => value !== null && value !== undefined && value !== false && value !== '')
    .map(([key, value]) => {
      if (!/^[A-Za-z][A-Za-z0-9-]*$/.test(key)) return ''
      return value === true ? ` ${key}` : ` ${key}="${escapeHtml(value)}"`
    })
    .join('')
}

// Contentful's Live Preview inspector mode is driven by these two data
// attributes. They are safe to render for every visitor — they do nothing
// without the SDK, which only loads in preview mode — and rendering them
// unconditionally keeps preview and production markup identical.
export function inspect (entryId, fieldId) {
  if (!entryId || !fieldId) return ''
  return attrs({ 'data-contentful-entry-id': entryId, 'data-contentful-field-id': fieldId })
}
