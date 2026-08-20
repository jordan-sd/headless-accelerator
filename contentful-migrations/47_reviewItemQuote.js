
// Review Item — drop the leading-quote-mark validation
//
// `32_reviewItem.js` gave `quote` a regexp validation rejecting any review whose
// first character is a quote mark, on the reasoning that the section's SCSS draws
// the opening and closing marks so a pasted pair would render doubled.
//
// The reasoning is right and the enforcement was wrong. The regexp also rejects a
// review that legitimately opens on a quoted phrase — `"Game changer" is how my
// wife put it.` — and there is no way for an editor to tell the two cases apart
// from the error message. Doubled quote marks are cosmetic, visible in preview,
// and something the editor can fix themselves; a refused save is neither. So the
// instruction stays in the field's help text and stops being a gate.
//
// Why this is a separate migration rather than an edit to 32: 32 has already been
// applied to master, and `run-migrations.js` keys the applied record by filename,
// so it will never re-run. Editing it in place changes what a *fresh* environment
// builds and leaves master untouched. `27_sectionLayout.js` records the same
// reasoning for not editing `23_section.js`.
//
// `validations()` replaces the whole array rather than appending to it, which is
// what makes this safe to apply to an environment where 32 already removed the
// regexp: the result is the same either way, so a fresh replay and master
// converge. The size cap is restated because omitting it would drop it.
//
// See docs/review-item-usage.md.

module.exports = function (migration) {
  migration.editContentType('reviewItem')
    .editField('quote')
    .validations([
      {
        'size': { 'max': 400 },
        'message': 'Keep the review to around 400 characters so the cards stay the same height. Trim a long review rather than shrinking the type.'
      }
    ])

  // Restated so the instruction survives without the validation behind it. The
  // help text is now the only place an editor is told about the quote marks.
  migration.editContentType('reviewItem')
    .changeFieldControl('quote', 'builtin', 'multipleLine', {
      helpText: 'The review in the customer\'s own words. Do not wrap it in quotation marks — the design draws those for you, so typing them gives you two sets. Quote marks inside the review are fine.'
    })
}
