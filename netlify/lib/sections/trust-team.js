// =============================================================================
// Trust / Team
// =============================================================================
//
// Figma: Trust / Team (node 2297:986). One SECTION holding ten sibling FRAMEs —
// five layouts x two viewports. There is no COMPONENT_SET,
// `componentPropertyDefinitions` is null and every child returns null for
// `variantProperties`, so none of it is a Figma variant axis: the five layout
// names are ours, and the desktop/mobile pair inside each one is a breakpoint
// the SCSS owns rather than a second field.
//
// Content type: trustTeam (contentful-migrations/36_trustTeam.js).
// Items: mediaItem (contentful-migrations/31_mediaItem.js), linked and fetched
// in this fragment — never in a second request from the browser.
// Editor docs: docs/trust-team-usage.md.
//
// One DOM, five layouts
// ---------------------
// Every layout emits the same markup: an optional header, then a list of
// members, each one a headshot plus a name, a role and an optional link. What
// changes between Horizontal Scroll, Stacked Simple, Two Column, Stacked Cards
// and Three Column is entirely CSS — avatar size, row versus column, card
// chrome, type step. That holds because all five Figma frames draw the same
// three pieces of content per person in a different arrangement.
//
// The one structural difference is the carousel: Horizontal Scroll wraps the
// list in a scroll region and appends a label, prev/next buttons and pagination
// dots. Those are a content choice (the `layout` field), not a viewport, so a
// second branch there costs nothing — unlike a breakpoint, where two DOMs would
// be unshippable.
//
// Known gap: there is no bio
// --------------------------
// Stacked Simple, Two Column and Three Column also draw a multi-line bio under
// the role, Stacked Cards draws five "Label: value" meta pairs plus a pull
// quote, and Three Column draws a Tag. `mediaItem` has one text field, `body`,
// and this section spends it on the role — see the header of 31_mediaItem.js.
// So those layouts render headshot + name + role until someone decides between
// a second text field on `mediaItem` (paid for by its other two consumers) and
// the last content type slot. Nothing is faked here.
//
// With no bio there is nothing to expand, so the "Read more / Read less"
// control Figma draws on Two Column and Three Column is not rendered either. An
// item's linkLabel / linkUrl renders as a real link where an editor supplies
// one, which is what "View Full Profile" is on the Stacked Cards frame.
//
// JavaScript
// ----------
// Only Horizontal Scroll ships behaviour, and only as an enhancement: the track
// is a native horizontal scroller, usable by touch, trackpad and keyboard with
// no script at all. The arrows and dots cannot work without JavaScript, so they
// are rendered `hidden` and src/behaviours/trust-team.js unhides and wires them.
// A dead control is worse than an absent one.
//
// =============================================================================

import { attrs, classNames, escapeHtml, inspect, safeUrl, variant } from '../html.js'

export const contentType = 'TrustTeam'

// The people come down nested in the page query. `limit: 12` matches the array
// size validation on the content type, so an entry that passes validation is
// never truncated here.
export const fragment = `
  fragment trustTeamFields on TrustTeam {
    sys { id }
    layout
    eyebrow
    heading
    headingEmphasis
    subhead
    carouselLabel
    membersCollection(limit: 12) {
      items {
        sys { id }
        title
        body
        image { url title description width height }
        linkLabel
        linkUrl
      }
    }
  }
`

// The editorial enum from the migration, mapped to a class modifier. Anything
// else an editor manages to save falls back to the field's own default rather
// than emitting a modifier with no styles behind it.
const LAYOUTS = {
  'Horizontal Scroll': 'horizontal-scroll',
  'Stacked Simple': 'stacked-simple',
  'Two Column': 'two-column',
  'Stacked Cards': 'stacked-cards',
  'Three Column': 'three-column'
}

// The Figma chevrons at their drawn size. Decorative: each button's accessible
// name is the visually hidden label beside the glyph, so the icon has nothing
// left to say.
const CHEVRON_LEFT = '<svg class="sd-trust-team__chevron" width="32" height="32" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M8.3 12a1.05 1.05 0 0 1 .31-.74l6-6a1.05 1.05 0 0 1 1.48 1.48L10.84 12l5.26 5.26a1.05 1.05 0 0 1-1.48 1.48l-6-6a1.05 1.05 0 0 1-.31-.74Z"/></svg>'

const CHEVRON_RIGHT = '<svg class="sd-trust-team__chevron" width="32" height="32" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M15.7 12a1.05 1.05 0 0 1-.31.74l-6 6a1.05 1.05 0 0 1-1.48-1.48L13.16 12 7.9 6.74a1.05 1.05 0 0 1 1.48-1.48l6 6c.2.2.31.46.31.74Z"/></svg>'

// ids have to be unique on the page and valid in an id attribute. Contentful
// sys ids are alphanumeric, but this is defensive: an id is a place escaping
// cannot help, because a broken id silently breaks aria-controls rather than
// throwing.
function idBase (entryId) {
  return `sd_trust_team_${String(entryId || 'x').replace(/[^A-Za-z0-9_-]/g, '')}`
}

// Figma draws the headshots square and crops them to a circle (or, on Stacked
// Cards, to the card corner). The width/height attributes are the intrinsic
// asset dimensions, so the browser has an aspect ratio before the CSS lands and
// the row does not jump; the crop itself is the stylesheet's job.
function renderAvatar (asset, memberName) {
  if (!asset?.url) return ''

  // Alt text lives in the asset's own Description field, falling back to the
  // asset title and then to the person's name. The fragment already queries
  // `title` and did not use it, so the first two steps of this chain cost
  // nothing.
  //
  // The empty alt is kept as the last resort, not the first: a headshot beside
  // its own name and role is decorative under WCAG's adjacent-text rule, and
  // decorative means an empty alt rather than a missing one. But relying on
  // that put alt="" on every headshot in the section, which is only correct for
  // as long as the name really is adjacent — so name the person when we can.
  const alt = ` alt="${escapeHtml(asset.description || asset.title || memberName || '')}"`

  return `<img class="sd-trust-team__avatar"${alt}${attrs({
    src: asset.url,
    width: asset.width,
    height: asset.height,
    loading: 'lazy',
    decoding: 'async'
  })}>`
}

function renderMember (member, index, base, headingLevel) {
  if (!member) return ''

  const memberId = member.sys?.id
  const avatar = renderAvatar(member.image, member.title)

  const name = member.title
    ? `<h${headingLevel} class="sd-trust-team__name"${inspect(memberId, 'title')}>${escapeHtml(member.title)}</h${headingLevel}>`
    : ''

  const role = member.body
    ? `<p class="sd-trust-team__role"${inspect(memberId, 'body')}>${escapeHtml(member.body)}</p>`
    : ''

  // A label with no destination is not a link, and a destination with no label
  // has no accessible name — mediaItem's own field help says as much, so both
  // are required together here rather than one being invented.
  //
  // No icon: the Figma node ("View Full Profile" on Stacked Cards) is a bare
  // TEXT node with no glyph sibling at either viewport. CHEVRON_RIGHT stays
  // defined for the carousel's next button, which is its only caller.
  const link = (member.linkUrl && member.linkLabel)
    ? `<a class="sd-trust-team__link"${attrs({ href: safeUrl(member.linkUrl) })}${inspect(memberId, 'linkLabel')}>${escapeHtml(member.linkLabel)}</a>`
    : ''

  if (!avatar && !name && !role) return ''

  const text = (name || role || link)
    ? `<div class="sd-trust-team__member-text">${name}${role}${link}</div>`
    : ''

  return `<li class="sd-trust-team__member"${attrs({ id: `${base}_m${index}` })}>${avatar}${text}</li>`
}

// Prev / next and the pagination dots. Both are `hidden` in the server-rendered
// markup: they do nothing without JavaScript, and the track behind them is a
// native scroller that works without either. src/behaviours/trust-team.js
// removes the attribute once it has bound them.
function renderCarouselControls (members, base, trackId) {
  const arrows = '<div class="sd-trust-team__arrows" hidden data-carousel-arrows>' +
    `<button class="sd-trust-team__arrow" type="button" data-carousel-step="-1"${attrs({ 'aria-controls': trackId })}>${CHEVRON_LEFT}<span class="sr-only">Previous team members</span></button>` +
    `<button class="sd-trust-team__arrow" type="button" data-carousel-step="1"${attrs({ 'aria-controls': trackId })}>${CHEVRON_RIGHT}<span class="sr-only">Next team members</span></button>` +
    '</div>'

  // One dot per person, counted from the list rather than typed by an editor —
  // a dot-count field would go stale the moment a card was added. Each dot is
  // named after the person it scrolls to, so the control reads as something
  // other than "button, button, button".
  const dots = members
    .map((member, index) => {
      const label = member?.title ? `Show ${member.title}` : `Show team member ${index + 1}`

      return `<li class="sd-trust-team__dot-item"><button class="sd-trust-team__dot" type="button"${attrs({
        'data-carousel-goto': `${base}_m${index}`,
        'aria-current': index === 0 ? 'true' : false
      })}><span class="sr-only">${escapeHtml(label)}</span></button></li>`
    })
    .join('')

  return `<div class="sd-trust-team__carousel-controls">${arrows}<ol class="sd-trust-team__dots" hidden data-carousel-dots>${dots}</ol></div>`
}

export function render (data) {
  const id = data.sys?.id
  const layout = variant(LAYOUTS, data.layout, 'Horizontal Scroll')
  const base = idBase(id)

  // A person with no name, no role and no headshot is an empty card.
  const members = (data.membersCollection?.items || [])
    .filter((member) => member && (member.title || member.body || member.image?.url))

  // The wrapper drops empty sections, so a team with nobody in it renders
  // nothing rather than a band of padding around a lone heading.
  if (!members.length) return ''

  // Drawn above the heading but switched off in both frames that carry it
  // (2297:990 and 2297:1125 are hidden "How it works" text), so it renders only
  // when an editor fills the slot in.
  const eyebrow = data.eyebrow
    ? `<p class="sd-trust-team__eyebrow"${inspect(id, 'eyebrow')}>${escapeHtml(data.eyebrow)}</p>`
    : ''

  // The Figma heading is one sentence set in two faces: a sans-serif opening
  // run, then a serif run filled with the brand gradient. One <h2> holding two
  // spans keeps it a single heading for assistive technology, which is what it
  // reads as. The space between the spans survives in the accessible name and
  // in copied text even where the layout collapses it.
  const lead = data.heading
    ? `<span class="sd-trust-team__lead"${inspect(id, 'heading')}>${escapeHtml(data.heading)}</span>`
    : ''

  const emphasis = data.headingEmphasis
    ? `<span class="sd-trust-team__emphasis"${inspect(id, 'headingEmphasis')}>${escapeHtml(data.headingEmphasis)}</span>`
    : ''

  const heading = (lead || emphasis)
    ? `<h2 class="sd-trust-team__heading">${[lead, emphasis].filter(Boolean).join(' ')}</h2>`
    : ''

  const subhead = data.subhead
    ? `<p class="sd-trust-team__subhead"${inspect(id, 'subhead')}>${escapeHtml(data.subhead)}</p>`
    : ''

  const header = (eyebrow || heading || subhead)
    ? `<div class="sd-trust-team__header">${eyebrow}${heading}${subhead}</div>`
    : ''

  // With a section heading the names descend to h3. Two Column draws no header
  // at all, and an entry can legitimately omit it, in which case the names are
  // the top level here and take h2 rather than skipping a level to h3.
  const headingLevel = heading ? 3 : 2

  const rows = members.map((member, index) => renderMember(member, index, base, headingLevel)).join('')
  const list = `<ul class="sd-trust-team__list"${inspect(id, 'members')}>${rows}</ul>`

  if (layout !== 'horizontal-scroll') {
    return `<div class="${classNames('sd-trust-team', `sd-trust-team--${layout}`)}">${header}${list}</div>`
  }

  // The scroll region needs an accessible name to be announced, and tabindex so
  // it can be reached and scrolled with a keyboard — a scrollable box that is
  // not focusable is unreachable without a pointer.
  const trackName = [data.heading, data.headingEmphasis].filter(Boolean).join(' ') || 'Team members'

  const trackId = `${base}_track`

  const track = `<div class="sd-trust-team__track" role="group" tabindex="0"${attrs({
    id: trackId,
    'aria-label': trackName
  })}>${list}</div>`

  const carouselLabel = data.carouselLabel
    ? `<p class="sd-trust-team__carousel-label"${inspect(id, 'carouselLabel')}>${escapeHtml(data.carouselLabel)}</p>`
    : ''

  const controls = renderCarouselControls(members, base, trackId)

  const carousel = `<div class="sd-trust-team__carousel" data-behaviour="trust-team-carousel">${track}` +
    `<div class="sd-trust-team__carousel-footer">${carouselLabel}${controls}</div></div>`

  return `<div class="${classNames('sd-trust-team', `sd-trust-team--${layout}`)}">${header}${carousel}</div>`
}
