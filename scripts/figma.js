#!/usr/bin/env node
//
// Figma CLI for the Rebrand 2026 library.
//
//   node scripts/figma.js find <text>            # section/component ids by name
//   node scripts/figma.js node <id> [--depth N]  # raw Figma node JSON
//   node scripts/figma.js spec <id>              # distilled, token-resolved spec
//   node scripts/figma.js image <id> [--scale N] [--format png|svg] # rendered image url
//   node scripts/figma.js styles                 # published styles
//
// Flags: --fresh (bypass cache), --text (human-readable spec), --json (default)
//
// Why `spec` exists
// -----------------
// Figma returns raw values: #543cdd, 8px radius, a 12px/24%-alpha shadow. The
// design system in src/scss/theme/_tokens.scss already names every one of those.
// `spec` maps values back to their token name and flags anything it cannot
// match, so the answer to "what colour is this button" is `--sd-primary-60`
// rather than a hex an agent would paste into a stylesheet. An `unresolved`
// entry means either genuine drift from the published styles or a token this
// repo has not extracted yet — both worth a human look, never worth hardcoding.

const fs = require('fs')
const path = require('path')

require('dotenv').config({ quiet: true })

const FILE_KEY = process.env.FIGMA_FILE_KEY || 'brbBsCFJbbvnsdwpmQor9T'
const TOKEN = process.env.FIGMA_TOKEN
const API = 'https://api.figma.com/v1'
const CACHE_DIR = path.join(__dirname, '..', '.figma-cache')
const TOKENS_FILE = path.join(__dirname, '..', 'src', 'scss', 'theme', '_tokens.scss')

const argv = process.argv.slice(2)
const command = argv[0]
const positional = argv.slice(1).filter((a) => !a.startsWith('--'))
const flag = (name, fallback) => {
  const i = argv.indexOf(`--${name}`)
  return i === -1 ? fallback : (argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : true)
}
const has = (name) => argv.includes(`--${name}`)

// =============================================================================
// Fetch + cache
// =============================================================================

async function figma (endpoint, cacheKey) {
  if (!TOKEN) {
    console.error('FIGMA_TOKEN is not set. Add it to .env (Figma > Settings > Personal access tokens).')
    process.exit(1)
  }

  const cacheFile = cacheKey ? path.join(CACHE_DIR, `${cacheKey}.json`) : null
  if (cacheFile && !has('fresh') && fs.existsSync(cacheFile)) {
    return JSON.parse(fs.readFileSync(cacheFile, 'utf8'))
  }

  const response = await fetch(`${API}${endpoint}`, { headers: { 'X-Figma-Token': TOKEN } })
  if (!response.ok) {
    console.error(`Figma API ${response.status} ${response.statusText} for ${endpoint}`)
    console.error(await response.text())
    process.exit(1)
  }
  const data = await response.json()

  if (cacheFile) {
    fs.mkdirSync(CACHE_DIR, { recursive: true })
    fs.writeFileSync(cacheFile, JSON.stringify(data))
  }
  return data
}

// Figma node ids are '1951:1034' in the API and '1951-1034' in share urls.
const normalizeId = (id) => String(id).replace('-', ':')

// =============================================================================
// Token resolution — src/scss/theme/_tokens.scss is the source of truth
// =============================================================================

function loadTokens () {
  const scss = fs.readFileSync(TOKENS_FILE, 'utf8')

  // -- Colour ramps: `$sd-primary: ( 10: #faf9ff, ... );`
  const colors = new Map()
  const rampRe = /\$sd-(primary|secondary|tertiary|accent|neutral|error):\s*\(([^)]*)\)/g
  let match
  while ((match = rampRe.exec(scss)) !== null) {
    const ramp = match[1]
    const stepRe = /(\d+):\s*(#[0-9a-fA-F]{6})/g
    let step
    while ((step = stepRe.exec(match[2])) !== null) {
      colors.set(step[2].toLowerCase(), `--sd-${ramp}-${step[1]}`)
    }
  }

  // -- Type scales: `"large": (40px, 46px, 32px, 38px)`
  //
  // Every 4-tuple scale in the tokens file is listed here. Miss one and its
  // styles come back as `unresolved`, which reads as design drift when it is
  // really just this parser being out of date — exactly what happened when
  // $sd-list-scale was added and this list still said title/paragraph only.
  const type = []
  for (const family of ['title', 'paragraph', 'list']) {
    const block = scss.match(new RegExp(`\\$sd-${family}-scale:\\s*\\(([\\s\\S]*?)\\n\\);`))
    if (!block) continue
    const stepRe = /"([a-z]+)":\s*\((\d+)px,\s*(\d+)px,\s*(\d+)px,\s*(\d+)px\)/g
    let step
    while ((step = stepRe.exec(block[1])) !== null) {
      type.push({ family, step: step[1], desktop: [+step[2], +step[3]], mobile: [+step[4], +step[5]] })
    }
  }

  // Tag and badge are fixed (size, line-height) pairs, not scales, so they are
  // stored as a step whose desktop and mobile pairs are identical.
  for (const name of ['tag', 'badge']) {
    const pair = scss.match(new RegExp(`\\$sd-${name}-type:\\s*\\((\\d+)px,\\s*(\\d+)px\\)`))
    if (!pair) continue
    const value = [+pair[1], +pair[2]]
    type.push({ family: 'label', step: name, desktop: value, mobile: value })
  }

  // -- Shape and control geometry
  const scalar = (name) => {
    const m = scss.match(new RegExp(`\\$sd-${name}:\\s*(\\d+)`))
    return m ? +m[1] : null
  }
  const radius = {
    [scalar('radius-tag')]: '--sd-radius-tag',
    [scalar('radius-field')]: '--sd-radius-field',
    [scalar('radius-pill')]: '--sd-radius-pill'
  }
  const controlHeight = {
    [scalar('control-height-large')]: 'large',
    [scalar('control-height-medium')]: 'medium',
    [scalar('control-height-small')]: 'small'
  }

  // -- Shadows: rebuild the 3 tints x 3 levels x 3 depths matrix and index it by
  //    the geometry + colour Figma reports, so an effect can be looked up.
  const tints = { neutral: [57, 56, 61], primary: [33, 19, 109], secondary: [116, 53, 26] }
  const levels = { light: 0.12, medium: 0.24, dark: 0.36 }
  const depths = { 10: [6, 12, -4], 30: [12, 24, -6], 50: [18, 32, -8] }
  const shadows = new Map()
  for (const [tint, rgb] of Object.entries(tints)) {
    for (const [level, alpha] of Object.entries(levels)) {
      for (const [depth, geo] of Object.entries(depths)) {
        shadows.set(`${rgb.join(',')}|${alpha}|${geo.join(',')}`, `--sd-shadow-${tint}-${level}-${depth}`)
      }
    }
  }

  return { colors, type, radius, controlHeight, shadows }
}

const TOKENS = loadTokens()

const toHex = (c) => `#${['r', 'g', 'b']
  .map((k) => Math.round((c[k] ?? 0) * 255).toString(16).padStart(2, '0'))
  .join('')}`

function resolveColor (color) {
  const hex = toHex(color)
  const token = TOKENS.colors.get(hex)
  const alpha = color.a === undefined || color.a === 1 ? undefined : +color.a.toFixed(3)
  return token ? { token, hex, alpha } : { unresolved: hex, alpha }
}

// A size/line-height pair is not unique across the scales: paragraph/large's
// mobile step is 16/24 and paragraph/medium's desktop step is also 16/24, and
// title/xsmall's mobile step (18/22) collides with the list scale. Returning the
// first match silently picked whichever scale happened to be declared first,
// which mislabelled every medium button as paragraph/large. So collect every
// candidate, prefer the desktop reading, and surface the rest as `ambiguous` so
// the caller can pick using context the token maps do not carry.
function resolveType (style) {
  if (!style) return null
  const size = Math.round(style.fontSize)
  const line = Math.round(style.lineHeightPx ?? 0)
  const base = { family: style.fontFamily, weight: style.fontWeight, size, lineHeight: line }

  const matches = []
  for (const t of TOKENS.type) {
    if (t.desktop[0] === size && t.desktop[1] === line) matches.push({ t, viewport: 'desktop' })
    if (t.mobile[0] === size && t.mobile[1] === line) matches.push({ t, viewport: 'mobile' })
  }
  if (!matches.length) return { ...base, unresolved: `${size}/${line}` }

  const preferred = matches.find((m) => m.viewport === 'desktop') || matches[0]
  const out = { ...base, scale: `${preferred.t.family}/${preferred.t.step}`, viewport: preferred.viewport }
  const others = matches
    .filter((m) => m !== preferred)
    .map((m) => `${m.t.family}/${m.t.step} (${m.viewport})`)
  if (others.length) out.ambiguous = others
  return out
}

function resolveShadow (effect) {
  const c = effect.color || {}
  const rgb = ['r', 'g', 'b'].map((k) => Math.round((c[k] ?? 0) * 255)).join(',')
  const geo = [Math.round(effect.offset?.y ?? 0), Math.round(effect.radius ?? 0), Math.round(effect.spread ?? 0)].join(',')
  const key = `${rgb}|${+(c.a ?? 1).toFixed(2)}|${geo}`
  const token = TOKENS.shadows.get(key)
  return token ? { token } : { unresolved: `0 ${geo.split(',').join('px ')}px rgba(${rgb},${(c.a ?? 1).toFixed(2)})` }
}

// =============================================================================
// spec — walk a node into a token-resolved description
// =============================================================================

function describe (node, depth = 0) {
  const out = { name: node.name, type: node.type }

  // -- Auto layout, which is what actually needs reproducing in CSS
  if (node.layoutMode && node.layoutMode !== 'NONE') {
    out.layout = {
      direction: node.layoutMode === 'HORIZONTAL' ? 'row' : 'column',
      gap: node.itemSpacing ?? 0,
      padding: [node.paddingTop ?? 0, node.paddingRight ?? 0, node.paddingBottom ?? 0, node.paddingLeft ?? 0],
      align: node.counterAxisAlignItems || 'MIN',
      justify: node.primaryAxisAlignItems || 'MIN',
      wrap: node.layoutWrap === 'WRAP'
    }
  }

  if (node.absoluteBoundingBox) {
    const { width, height } = node.absoluteBoundingBox
    out.size = { width: Math.round(width), height: Math.round(height) }
    const control = TOKENS.controlHeight[Math.round(height)]
    if (control) out.size.controlHeight = control
  }

  const fills = (node.fills || []).filter((f) => f.visible !== false)
  if (fills.length) {
    out.fills = fills.map((f) => f.type === 'SOLID'
      ? resolveColor({ ...f.color, a: f.opacity ?? f.color.a })
      : { type: f.type, note: 'gradient — match against $sd-gradients' })
  }

  const strokes = (node.strokes || []).filter((s) => s.visible !== false)
  if (strokes.length) {
    out.stroke = { width: node.strokeWeight, color: resolveColor(strokes[0].color || {}) }
  }

  if (node.cornerRadius !== undefined) {
    const px = Math.round(node.cornerRadius)
    // Figma expresses a fully round control as an arbitrarily large radius
    // (150px on a 44px button), so anything at or past half the height is the
    // pill token rather than drift. _tokens.scss notes the same thing.
    const height = out.size ? out.size.height : null
    const isPill = height !== null && px * 2 >= height
    const token = isPill ? '--sd-radius-pill' : TOKENS.radius[px]
    out.radius = token ? { token, px } : { unresolved: `${px}px` }
  }

  const effects = (node.effects || []).filter((e) => e.visible !== false && e.type.includes('SHADOW'))
  if (effects.length) out.shadows = effects.map(resolveShadow)

  if (node.type === 'TEXT') {
    out.text = node.characters
    out.typography = resolveType(node.style)
  }

  if (node.componentId) out.componentId = node.componentId

  const children = (node.children || []).filter((c) => c.visible !== false)
  if (children.length && depth < 6) {
    out.children = children.map((c) => describe(c, depth + 1))
  } else if (children.length) {
    out.children = `${children.length} more levels — re-run with a child id`
  }

  return out
}

// Collects every `unresolved` in the tree so drift is a headline, not a detail
// buried six levels down.
function collectUnresolved (spec, into = [], trail = []) {
  const here = [...trail, spec.name]
  for (const [key, value] of Object.entries(spec)) {
    if (key === 'children') continue
    const items = Array.isArray(value) ? value : [value]
    for (const item of items) {
      if (item && typeof item === 'object' && item.unresolved) {
        into.push({ at: here.join(' > '), property: key, value: item.unresolved })
      }
    }
  }
  if (Array.isArray(spec.children)) spec.children.forEach((c) => collectUnresolved(c, into, here))
  return into
}

// =============================================================================
// Commands
// =============================================================================

function walkNames (node, test, out = [], trail = []) {
  const here = [...trail, node.name]
  if (test(node)) out.push({ id: node.id, type: node.type, name: node.name, path: here.join(' > ') })
  for (const child of node.children || []) walkNames(child, test, out, here)
  return out
}

async function main () {
  switch (command) {
    case 'find': {
      const needle = positional.join(' ').toLowerCase()
      if (!needle) return console.error('usage: figma.js find <text>')
      const file = await figma(`/files/${FILE_KEY}?depth=4`, 'file-depth4')
      const hits = walkNames(file.document, (n) =>
        n.name.toLowerCase().includes(needle) &&
        ['SECTION', 'COMPONENT', 'COMPONENT_SET', 'FRAME', 'CANVAS'].includes(n.type))
      if (!hits.length) return console.log(`No SECTION/COMPONENT/FRAME matching "${needle}".`)
      hits.forEach((h) => console.log(`${h.id.padEnd(14)} ${h.type.padEnd(14)} ${h.path}`))
      break
    }

    case 'node': {
      const id = normalizeId(positional[0])
      if (!id) return console.error('usage: figma.js node <id> [--depth N]')
      const depth = flag('depth', 2)
      const data = await figma(`/files/${FILE_KEY}/nodes?ids=${id}&depth=${depth}`, `node-${id.replace(':', '-')}-d${depth}`)
      console.log(JSON.stringify(data.nodes[id]?.document ?? data, null, 2))
      break
    }

    case 'spec': {
      const id = normalizeId(positional[0])
      if (!id) return console.error('usage: figma.js spec <id>')
      const data = await figma(`/files/${FILE_KEY}/nodes?ids=${id}&depth=8`, `node-${id.replace(':', '-')}-d8`)
      const doc = data.nodes[id]?.document
      if (!doc) return console.error(`Node ${id} not found in ${FILE_KEY}.`)
      const spec = describe(doc)
      const unresolved = collectUnresolved(spec)
      console.log(JSON.stringify({ id, unresolved, spec }, null, 2))
      if (unresolved.length) {
        console.error(`\n${unresolved.length} value(s) did not map to a token — see "unresolved" above.`)
        console.error('Do not hardcode these. Either they are drift from the published Figma styles,')
        console.error('or _tokens.scss needs extending. Ask before doing either.')
      }
      break
    }

    case 'image': {
      const id = normalizeId(positional[0])
      if (!id) return console.error('usage: figma.js image <id> [--scale N] [--format png|svg]')
      const scale = flag('scale', 2)
      // svg is for exporting icon and logo assets; the url serves the raw SVG.
      const format = flag('format', 'png') === 'svg' ? 'svg' : 'png'
      const svgOpts = format === 'svg' ? '&svg_outline_text=true&svg_include_id=false' : ''
      const data = await figma(`/images/${FILE_KEY}?ids=${id}&format=${format}&scale=${scale}${svgOpts}`)
      console.log(data.images[id] || JSON.stringify(data))
      break
    }

    case 'styles': {
      const data = await figma(`/files/${FILE_KEY}/styles`, 'styles')
      const grouped = {}
      for (const s of data.meta.styles) (grouped[s.style_type] ||= []).push(s.name)
      for (const [type, names] of Object.entries(grouped)) {
        console.log(`\n## ${type} (${names.length})`)
        names.sort().forEach((n) => console.log(`   ${n}`))
      }
      break
    }

    default:
      console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(2, 16).join('\n').replace(/^\/\/ ?/gm, ''))
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
