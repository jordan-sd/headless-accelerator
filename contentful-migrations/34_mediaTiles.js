
// Media / Tiles
//
// Figma: Media / Tiles (node 3312:1912). A centred two-run heading over a photo
// beside a grid of stat tiles — icon, number, label — two per row on desktop and
// stacked under the photo on mobile.
//
// Four plain frames, no COMPONENT_SET and no componentPropertyDefinitions, so
// there is no Figma variant switching to mirror. The only difference between
// Tiles-Image Left and Tiles-Image Right is which side of the row the photo sits
// on at desktop; at mobile the photo is the first child in both. That is one
// editorial axis, so it is one field.
//
// Not modelled, on purpose:
//   * The image corner radius. Image Left draws a full circle, Image Right a
//     24px rounding — an open question in the spec, and a design decision either
//     way. The SCSS picks the radius from the position; an editor does not get a
//     radius control.
//   * The heading's two faces (Lato 700 on --sd-primary-80, then PT Serif 700
//     filled with $sd-gradients key 1), the gradient icon fill, the type steps,
//     the --sd-secondary-10 band and every gap in the spec table. All SCSS.
//   * The stat number. It is content, not a count — it lives on each linked
//     Media Item, not on a field here.
//
// The tiles are `mediaItem` entries (31_mediaItem.js), the shared repeater item.
// Do not add a Tiles-specific item type: the space is on the free plan with a
// hard 25 content type limit.
//
// See docs/media-tiles-usage.md and docs/section-authoring.md.

module.exports = function (migration) {
  const mediaTiles = migration.createContentType('mediaTiles')
    .name('Media / Tiles')
    .description('A two-part centred heading over a photo and a grid of icon + number + label stat tiles. Figma: Media / Tiles.')
    .displayField('heading')

  // Run 1 of the heading — the sans-serif opening words, "Real results for a".
  // Same shape as 30_textHeaderSubhead.js; the section opens with a heading and
  // is broken without one.
  mediaTiles.createField('heading').name('Heading').type('Symbol').required(true)

  // Run 2 — the serif, gradient-filled closing words, "better quality of life".
  // Optional: a single-run heading still renders, it just loses the flourish.
  mediaTiles.createField('headingEmphasis').name('Heading Emphasis').type('Symbol').required(false)

  // Drawn in Figma but switched off in all four frames (3312:1728 / 3312:1823 /
  // 3312:1764 / 3312:1859). The gap tokens for it exist at both viewports, so it
  // is an optional slot rather than a field we leave out: fill it and the line
  // renders, leave it empty and the header closes up.
  mediaTiles.createField('subhead').name('Subhead').type('Text').required(false).validations([
    {
      'size': { 'max': 300 },
      'message': 'Keep the subhead to a sentence or two — around 300 characters.'
    }
  ])

  // The photo is half the body row. Required — the stats alone are a different
  // section. Images only, so a PDF picked here cannot reach the renderer.
  mediaTiles.createField('image').name('Image').type('Link').linkType('Asset').required(true).validations([
    {
      'linkMimetypeGroup': ['image'],
      'message': 'Images only — JPG, PNG, SVG or WebP.'
    }
  ])

  // The one axis the design varies. Editorial language, not flex-direction: the
  // renderer maps these to the row order and the SCSS owns the rest. Both values
  // collapse to the same stacked mobile layout, which is why this is a position
  // and not a layout.
  mediaTiles.createField('imagePosition').name('Image Position').type('Symbol').required(false).validations([
    { 'in': ['Image Left', 'Image Right'] }
  ]).defaultValue({ 'en-US': 'Image Left' })

  // The stat tiles, in the order they should read. Links to the shared
  // `mediaItem` type: title = the number, body = the label, image = the icon.
  // Two per row, so Figma's four is the natural full grid; two is the smallest
  // that still fills a row.
  mediaTiles.createField('tiles').name('Tiles').type('Array').required(true).items({
    'type': 'Link',
    'linkType': 'Entry',
    'validations': [
      {
        'linkContentType': ['mediaItem'],
        'message': 'Tiles are Media Item entries.'
      }
    ]
  }).validations([
    {
      'size': { 'min': 2, 'max': 4 },
      'message': 'Between two and four tiles. They lay out two per row, so an odd count leaves a gap in the last row.'
    }
  ])

  mediaTiles.changeFieldControl('heading', 'builtin', 'singleLine', {
    helpText: 'The opening words of the heading. Renders in the sans-serif face.'
  })
  mediaTiles.changeFieldControl('headingEmphasis', 'builtin', 'singleLine', {
    helpText: 'Optional. The closing words of the heading, continuing the same sentence. Renders in the serif face with the brand gradient.'
  })
  mediaTiles.changeFieldControl('subhead', 'builtin', 'multipleLine', {
    helpText: 'Optional. A supporting line under the heading. Plain text — no links or formatting. Leave it empty to match the Figma frames, which hide it.'
  })
  mediaTiles.changeFieldControl('image', 'builtin', 'assetLinkEditor', {
    helpText: 'The photo beside the tiles. Upload a square image — it is cropped to a square and rounded. Write the alt text in the asset\'s Description field.'
  })
  mediaTiles.changeFieldControl('imagePosition', 'builtin', 'dropdown', {
    helpText: 'Which side the photo sits on at desktop width. On mobile the photo is always above the tiles.'
  })
  mediaTiles.changeFieldControl('tiles', 'builtin', 'entryLinksEditor', {
    helpText: 'The stat tiles, two per row, in reading order. Each one is a Media Item: Title is the number ("96%"), Body is the label ("patient satisfaction"), Image is the icon.'
  })

  // Register the type on the section wrapper so editors can add it to a page.
  // This list is rebuilt whole each time, so it must name every section type
  // registered so far. `mediaItem` is deliberately absent — it is linked from
  // sections, never dropped onto a page.
  migration.editContentType('section')
    .editField('components')
    .items({
      'type': 'Link',
      'linkType': 'Entry',
      'validations': [{ 'linkContentType': ['textContent', 'textHeaderSubhead', 'mediaTiles'] }]
    })
}
