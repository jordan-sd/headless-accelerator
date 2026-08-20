// Navigation / Page Nav
//
// Figma: Navigation / Page Nav (node 4697:3375). An in-page navigation bar: a
// short row of links to headings further down the same page, with one link marked
// as the reader's current location.
//
// Four FRAMEs, two presentations, no Figma axis
// --------------------------------------------
// The section holds four plain FRAMEs — Page Nav - Banner at 1440 and 390, and
// Page Nav - Pills at 1440 and 393. There is no COMPONENT_SET, no
// componentPropertyDefinitions and no variantProperties anywhere in the section,
// so there is no published axis to mirror and there is explicitly no Device axis
// either (contrast the `Fields` set, which does publish Device=Desktop/Mobile).
//
// The desktop/mobile pair is NOT a field. Every difference between the two
// drawings of a presentation is a responsive decision — the banner's padding
// going 48/160 to 32/16, its gaps 40/12 to 24/4, the pills bar gaining a 16px
// inline pad and losing 4px of height — and lives in
// src/scss/sections/_navigation-page-nav.scss, switching at $sd-type-breakpoint.
//
// That leaves one axis an editor decides: which of the two drawn bars this is.
// Hence one enum, `presentation`, two values, in editorial language — Banner /
// Pills. Not the frame names, not `--banner`/`--pills` SCSS modifiers, and not
// two content types: the content is identical in both (a label and an anchor per
// link) and the space is on the free plan with a hard 25-content-type limit.
//
// Why the links are a JSON Object and not a repeater item type
// -----------------------------------------------------------
// A link here is two short strings: a label and an anchor. AGENTS.md's budget
// rule names this case outright — "a short list of links ... is a JSON or asset
// array field, not a content type. Only promote a repeater to its own type when
// the item has more than about three fields or needs reuse across entries." A
// label/anchor pair has two fields and is meaningless outside the page it points
// into, so it fails both tests, and there is one content type slot spare for the
// entire remaining library.
//
// `mediaItem` (31_mediaItem.js) was considered and rejected: it carries image,
// title, body, linkLabel and linkUrl, so six chips would be six entries to
// create, publish and keep ordered, each with four fields an editor must leave
// empty, and each capable of holding a full URL where only a same-page anchor is
// valid. One JSON document keeps the row in one place, in one order.
//
// Trade-off, stated plainly rather than discovered later:
//   * The JSON editor has no picker, no preview and no validation. Contentful
//     cannot enforce the shape, the anchor syntax or the link count, so the
//     renderer validates and drops malformed links, and
//     docs/navigation-page-nav-usage.md documents the shape with a worked example
//     an editor can copy. An undocumented JSON field is unusable; that doc is
//     part of this migration, not an extra.
//   * Anchors are typed by hand and are not checked against the page. A renamed
//     heading silently breaks a link. Documented, with the fix (put the id on the
//     target, then paste it here).
//
// Accessibility is the point of this section
// ------------------------------------------
// This is navigation, so the model exists to make correct navigation markup
// unavoidable. The renderer owes it:
//   * A real <nav> element with an accessible name. That name is a field
//     (`navLabel`), required with a default, so it cannot be empty: a page with
//     two navigations and no names is unusable with a screen reader's landmark
//     list. The <nav> wraps the link row only — the Banner's heading sits above
//     it as the band's <h2>, not inside the landmark.
//   * Real anchors: <a href="#anchor">. Every link in this section navigates, so
//     every link is an <a>. Never a <button>, never a div with a click handler —
//     that is the repo's "navigating controls are <a>, acting controls are
//     <button>" rule, and it is what gives the row Tab order, Enter, middle
//     click, copy-link and browser history for free.
//   * The current-section indicator is aria-current, not a class alone. The white
//     Banner chip and the --sd-secondary-60 Pill are the same state drawn twice;
//     `current` in the JSON expresses it, and the renderer emits
//     aria-current="location" on that link. A colour swap that says nothing to a
//     screen reader is not an indicator.
//   * The section works as plain anchors with no JavaScript, which is why
//     `current` is authored data rather than something only a scroll observer can
//     know. Scroll-driven highlighting is progressive enhancement through the
//     data-behaviour registry in src/app.js: it moves the same aria-current
//     attribute, and it respects prefers-reduced-motion (no smooth scrolling and
//     no animated indicator when reduced motion is requested).
//   * If the bar is made sticky, it must not cover the heading it just scrolled
//     to — scroll-margin-top on the targets, sized to the bar — and it must not
//     trap focus: it is a plain row of links in document order, with the app's
//     global focus ring visible against both the gradient band and the pills bar.
//     No focus-visible treatment is published for any button variant in Figma.
//
// Sticky is deliberately NOT a field. Nothing in the Figma section declares
// sticky positioning, and "should this stick" is not something the design offers
// as a choice — if the Pills bar sticks, it sticks in SCSS for every entry. An
// undesigned boolean in Contentful is a design decision smuggled into content.
//
// Not modelled, on purpose:
//   * The Banner's gradient band ($sd-gradients key 2), the white active chip,
//     the transparent inactive chips, the pill radius. Design system, SCSS.
//   * The Pills bar's 90%-alpha --sd-neutral-30 surface, its 1px bottom border,
//     its shadow, and the active pill's --sd-secondary-60 override. Same reason.
//     There is no colour picker and no "highlight colour" field.
//   * Type steps: the heading's title("xl", $mobile-step: "large"), the chips'
//     paragraph("large"), the pills' fixed 14/22 button label. Foundation.
//   * Every gap and pad in the spec tables, and the 160px desktop gutter (which
//     is not $container-width — the partial states it explicitly rather than
//     wrapping in .sd-container).
//   * The 1080px switch point. A foundation convention, not an editorial choice.
//   * Overflow at narrow widths. Both mobile frames clip a row wider than the
//     viewport; how a too-long row behaves (wrap or scroll) is a layout decision
//     for the partial, not a field. The link cap below is the editorial half of
//     that answer.
//   * The item count difference between the two mobile frames (the Pills mobile
//     frame drops "CPAP Tips"). Content-driven, not a breakpoint rule: an editor
//     lists the links once and both widths draw all of them.
//   * Interactive states. The Pills inherit all four published Button states from
//     .sd-button--white; the Banner chips are plain FRAMEs with no hover, focus,
//     active or disabled drawing anywhere in the section.
//   * The surface, vertical rhythm and content width of the band around the
//     section. Those belong to the parent `section` entry.
//
// See docs/navigation-page-nav-usage.md and docs/section-authoring.md.

module.exports = function (migration) {
  const navigationPageNav = migration.createContentType('navigationPageNav')
    .name('Navigation / Page Nav')
    .description('An in-page navigation bar: a short row of anchor links to headings on the same page, drawn either as a heading over chips on a gradient band, or as a full-width bar of pills. Figma: Navigation / Page Nav.')
    .displayField('title')

  // Admin label only. The Pills presentation draws no text of its own beyond the
  // links, so there is no rendered string to name the entry with. Required
  // because it is the display field: without it the entry list is a wall of
  // "Untitled" and an editor cannot tell two page navs apart in the Section's
  // reference picker.
  navigationPageNav.createField('title').name('Internal Name').type('Symbol').required(true).validations([
    {
      'size': { 'max': 120 },
      'message': 'A short label for finding this entry again — it is not shown on the page.'
    }
  ])

  // The one axis the design varies. Required with a default rather than optional:
  // both values are fully drawn treatments and there is no third undrawn
  // fallback, so an empty value would be an editorial state the design does not
  // have. Banner is the default — the first frame in the Figma section.
  navigationPageNav.createField('presentation').name('Presentation').type('Symbol').required(true).validations([
    {
      'in': ['Banner', 'Pills'],
      'message': 'Banner draws a heading over chips on the gradient band; Pills draws a full-width bar of pill buttons.'
    }
  ]).defaultValue({ 'en-US': 'Banner' })

  // The Banner band's own heading ("Sleep Health & Education"). Optional, and
  // drawn by Banner only — the Pills bar has no heading in either frame and
  // ignores this field. A Banner without it is still a legible chip row on the
  // gradient, so it is not required.
  //
  // It renders as the band's heading above the <nav>, not inside it: the nav's
  // accessible name comes from Accessible Label, so the two are never in
  // competition.
  navigationPageNav.createField('heading').name('Heading').type('Symbol').required(false).validations([
    {
      'size': { 'max': 80 },
      'message': 'One line — it sits centred above the links on the Banner presentation.'
    }
  ])

  // The <nav> landmark's accessible name, rendered as aria-label.
  //
  // Required with a default, which is the only combination that guarantees a
  // named landmark. A page carries several navigations — the site header, the
  // footer, this one — and a screen reader's landmark list reads them back by
  // name; three unnamed "navigation" entries are three coin flips. The design
  // does not break without it, but the section's purpose does, which is why this
  // is the one non-visual field here.
  //
  // Not a heading and not visible: keep it short and say what the links go to.
  navigationPageNav.createField('navLabel').name('Accessible Label').type('Symbol').required(true).validations([
    {
      'size': { 'max': 60 },
      'message': 'A few words naming this set of links, e.g. "On this page" or "Sleep health topics".'
    }
  ]).defaultValue({ 'en-US': 'On this page' })

  // The links. See the header for why this is JSON and not a repeater, and
  // docs/navigation-page-nav-usage.md for the copy-and-edit example.
  //
  // Required: this content type is the link row. Without it there is a gradient
  // band with a heading, which is Text / Header + Subhead.
  //
  // Shape — an array of objects:
  //
  //   [
  //     { "label": "Overview", "anchor": "overview", "current": true },
  //     { "label": "Treatment Options", "anchor": "treatment-options" },
  //     { "label": "FAQ", "anchor": "faq" }
  //   ]
  //
  //   label    required. The visible chip or pill text. Plain text, escaped on
  //            output, kept to a couple of words — the row is one line.
  //   anchor   required. The id of the heading on this page to jump to, written
  //            without the "#". The renderer emits href="#<anchor>" after
  //            trimming one leading "#" if an editor pastes one, and drops any
  //            link whose anchor is missing or is a full URL: this section only
  //            navigates within the current page. A link to another page belongs
  //            in the site header menu (navigationMenu) or in a CTA.
  //   current  optional boolean, default false. Marks the reader's current
  //            section — the white chip on Banner, the --sd-secondary-60 pill on
  //            Pills. The renderer emits aria-current="location" on it and marks
  //            at most one link, the first that sets it. Omit it entirely on a
  //            nav whose target sections are all on the same page and where the
  //            scroll enhancement will set it.
  //
  // An object with a `links` key was considered and rejected: there is nothing
  // else to put beside it, and a bare array is one less thing to get wrong in an
  // editor with no validation. The renderer accepts { "links": [...] } as well,
  // because that is the mistake this shape invites.
  //
  // Count: the drawn frames run to six links (Banner desktop, Pills desktop) and
  // five (Pills mobile). Two is the minimum that is a navigation; past about
  // eight the row overflows every viewport in the file and has stopped being a
  // glanceable bar. Neither bound is enforceable on a JSON field, so both are
  // documented and the renderer caps at eight.
  navigationPageNav.createField('links').name('Links').type('Object').required(true)

  navigationPageNav.changeFieldControl('title', 'builtin', 'singleLine', {
    helpText: 'Not shown on the page. It is the entry name in Contentful, so make it recognisable ("Sleep apnea hub — page nav, 6 links").'
  })
  navigationPageNav.changeFieldControl('presentation', 'builtin', 'dropdown', {
    helpText: 'Banner: a centred heading over a row of chips on the brand gradient band, for the top of a hub page. Pills: a slim full-width bar of white pill buttons with a bottom border, for jumping between sections of a long page. Both read the same Links content, so you can switch without re-entering them.'
  })
  navigationPageNav.changeFieldControl('heading', 'builtin', 'singleLine', {
    helpText: 'Optional, Banner only. One centred line above the chips. The Pills bar has no heading and ignores this.'
  })
  navigationPageNav.changeFieldControl('navLabel', 'builtin', 'singleLine', {
    helpText: 'Not visible on the page. It names this navigation for screen reader users, who hear it in the list of landmarks alongside the header and footer menus — so make it distinct from those ("On this page", "Sleep health topics"). Do not write the word "navigation": that is already announced.'
  })
  navigationPageNav.changeFieldControl('links', 'builtin', 'objectEditor', {
    helpText: 'The links, in the order they read: [ { "label": "Overview", "anchor": "overview" } ]. The anchor is the id of a heading on this page, without the "#" — add the id to that heading first. Set "current": true on at most one link to mark the section the reader is in. Copy the worked example from docs/navigation-page-nav-usage.md and edit it: there is no validation here, so a typo is a broken link. 2 to 8 links.'
  })

  // Register the type on the section wrapper so editors can add it to a page.
  // This list is rebuilt whole each time, so it must name every section type
  // registered so far, in migration order. The shared repeater item types
  // (mediaItem, reviewItem, disclosureItem) are deliberately absent — they are
  // added from inside their parent section, never straight onto a page.
  migration.editContentType('section')
    .editField('components')
    .items({
      'type': 'Link',
      'linkType': 'Entry',
      'validations': [{ 'linkContentType': ['textContent', 'textHeaderSubhead', 'mediaTiles', 'textDisclosure', 'trustTeam', 'mediaMulticolumn', 'mediaContentMedia', 'mediaVideo', 'textList', 'textComparison', 'promotionCtaBanner', 'navigationPageNav'] }]
    })
}
