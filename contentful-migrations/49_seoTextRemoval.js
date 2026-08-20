
// Remove the SEO Text content type
//
// `22_seoText.js` created a two-field type (title, copy) linked from
// `page.seoText`, and the edge function rendered it as a visible band of copy
// below all page content. It existed because the old architecture rendered every
// component client-side: this was the one block that arrived in the server
// response, so it was the only content a crawler could see.
//
// Rendering moved to the edge and every section is now server-rendered, so the
// reason it existed is gone. Four things make removing it the right call rather
// than merely possible:
//
//   1. It is not metadata. `page.seoTitle` and `page.seoDescription` are the
//      <meta> fields and they stay — this type only ever held visible body copy.
//   2. `textContent` does the same job better: rich text rather than a plain Text
//      field escaped into a rich-text wrapper, and it goes through the section
//      wrapper so it gets a surface, spacing and width like everything else. A
//      closing block of copy is a `textContent` section placed last.
//   3. It was already subtly broken. The renderer escaped a plain Text field into
//      a `.sd-rich-text` container, so newlines never became paragraphs and it
//      rendered as one slab however the editor formatted it.
//   4. The space is on the free plan with a hard 25 content type limit. Returning
//      this slot takes the space to 20 of 25.
//
// Verified before writing this: `content_type=seoText` returned `total: 0`, and
// no `page` entry linked one. Nothing is migrated and no content is lost. If that
// is no longer true when this runs, delete the entries first — Contentful refuses
// to delete a content type that still has any.
//
// ORDER MATTERS. The field goes first. `page.seoText` is a Link validated against
// `linkContentType: ['seoText']`, and Contentful will not delete a content type
// while a field still validates against it. Reversing these two lines fails on
// the second.
//
// This is a destructive migration and it is not reversible by re-running
// anything: replaying it against a fresh environment simply never creates the
// type, because `22_seoText.js` still does and this removes it again. That is
// consistent, just worth knowing.

module.exports = function (migration) {
  // 1. Drop the link field from `page`, so nothing validates against the type.
  migration.editContentType('page').deleteField('seoText')

  // 2. Now the type itself.
  migration.deleteContentType('seoText')
}
