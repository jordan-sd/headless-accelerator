
// Media / Content+Media — separate the block's style from the media's side
//
// Figma draws this section as three frames: Media Right, Media Left and Stylized
// Text Container. `design-parity` measured the first two against each other and
// found they differ in much more than which side the image sits on:
//
//   |               | Media Right frame | Media Left frame  |
//   |---------------|-------------------|-------------------|
//   | heading       | 32/38             | 48/54 (title/xl)  |
//   | image         | 480x480 square    | 360x446 portrait  |
//   | row gap       | 60                | 80                |
//   | content width | 960               | 1040              |
//
// `39_mediaContentMedia.js` modelled the difference as a position only, so those
// values went unimplemented and Media Left rendered as a plain mirror of Media
// Right. Implementing Figma literally would have been worse: `mediaPosition` is a
// POSITION, so an editor moving the image to the other side would silently also
// change their heading size, which reads as two different Figma examples rather
// than an intended rule.
//
// So the two concerns become two controls. `mediaPosition` keeps its job — which
// side the image is on, nothing else. `blockStyle` carries the prominence that
// Figma had baked into the position frames. `copyTreatment` (Plain / Stylized
// Card) is a third, untouched axis. An editor can now put a Feature block with
// the image on the right, which Figma never drew but which the design language
// clearly allows.
//
// `Standard` is the default deliberately: it is what the section already renders
// for both positions, so every existing entry keeps its current appearance when
// this field appears. Only an editor choosing `Feature` sees a change.
//
// Content width is NOT part of this field. The `section` wrapper owns width
// (`27_sectionLayout.js`: Contained 960px, or Full Bleed), so a Feature block
// renders in the 960px well unless the editor sets the parent Section's Width.
// There is no 1040px option today — reproducing Figma's Media Left frame exactly
// would need a new wrapper width value, which is a separate decision.
//
// Why this is a separate migration rather than an edit to 39: 39 has already been
// applied to master and the applied record is keyed by filename, so the runner
// will never re-run it. `createField` is also not idempotent — declaring the
// field in both files would make a fresh environment try to create it twice and
// error. It is declared here only. Same pattern as `27_sectionLayout.js`.
//
// See docs/media-content-media-usage.md.

module.exports = function (migration) {
  const mediaContentMedia = migration.editContentType('mediaContentMedia')

  // Editorial language, as always: `Feature` says "make this row bigger", not
  // `title/xl` or `portrait`. The renderer maps the value to a class and the SCSS
  // owns the heading step, the image aspect ratio and the row gap — a section's
  // design decisions do not become editor fields.
  mediaContentMedia.createField('blockStyle')
    .name('Block Style')
    .type('Symbol')
    .required(false)
    .validations([
      { 'in': ['Standard', 'Feature'] }
    ])
    .defaultValue({ 'en-US': 'Standard' })

  // Radio rather than dropdown: two values, and a radio shows both without the
  // editor opening a menu to find out what the alternative is.
  mediaContentMedia.changeFieldControl('blockStyle', 'builtin', 'radio', {
    helpText: 'How prominent this block is. Standard is the usual size, with a square image. Feature gives it a noticeably larger heading and an upright, taller-than-wide image — use it for a row you want read first. Feature does not make the block wider: for that, set the Width on the parent Section entry.'
  })

  // Same treatment for the position control, for the same reason. Restated here
  // rather than relying on the edit made to 39 after it had already been applied:
  // `changeFieldControl` is idempotent, so a fresh environment and master both
  // end up on radio whichever file ran.
  mediaContentMedia.changeFieldControl('mediaPosition', 'builtin', 'radio', {
    helpText: 'Which side the image sits on. This moves the image and nothing else — the heading size and the image shape come from Block Style. To reproduce the Figma "Media Left" frame, set Media Left and Block Style: Feature.'
  })

  // The field order an editor sees. blockStyle belongs next to the other two
  // variant fields rather than at the end after the CTA pair, which is where a
  // newly created field lands by default.
  mediaContentMedia.moveField('blockStyle').afterField('copyTreatment')
}
