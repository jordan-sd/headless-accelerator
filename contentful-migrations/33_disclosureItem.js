
// Disclosure Item — a shared repeater item, not a page section.
//
// One collapsible title/body pair. It is linked from a section (Text /
// Disclosure) and is never dropped onto a page on its own, so it is
// deliberately NOT added to the `linkContentType` list on `section`.components.
//
// Two Figma sections reduce to this one item, which is why they collapse into a
// single section type rather than two:
//
//   Text / Accordion, variant Accordion-FAQ (node 3343:4623)
//     FAQ Item = FAQ Question + Chevron, answer in the frame below, dividers
//     between items. Titles are full sentences: "How does the Home Sleep Test
//     process work?"
//
//   Text / Tabs, variant Tabs-Left justified (node 2468:11557)
//     FAQ Item = FAQ Question + Chevron, body revealed for the open item.
//     Titles are one-word labels: "Symptoms", "Risks", "Treatment".
//
// Hence `title`/`body` rather than `question`/`answer` — the tabs are not
// questions — and no tight length cap on the title, because it has to hold a
// real FAQ sentence as comfortably as it holds "Risks".
//
// Everything visual lives in SCSS: the chevron, the divider rules, the open and
// closed states, the type steps, and whether the set renders as stacked
// disclosures or as a tab list. Those are not editorial choices, so they are not
// fields. Ordering comes from the position of the link in the parent section's
// array, so there is no order field either.
//
// See docs/disclosure-item-usage.md and docs/section-authoring.md.

module.exports = function (migration) {
  const disclosureItem = migration.createContentType('disclosureItem')
    .name('Disclosure Item')
    .description('One collapsible title and body pair. Used by the accordion and tab sections; add it from the section, not on its own.')
    .displayField('title')

  // The always-visible line: the FAQ question, or the tab label. Plain text —
  // in both Figma frames this is a single unstyled text run, and the section
  // renders it inside the disclosure trigger, where inline markup would fight
  // the button semantics. No size validation: a Symbol already caps at 256
  // characters, and anything tighter would reject a legitimate FAQ question.
  disclosureItem.createField('title').name('Title').type('Symbol').required(true)

  // The revealed panel. Required — a disclosure with nothing behind it is a
  // control that does nothing.
  disclosureItem.createField('body').name('Body').type('RichText').required(true).validations([
    {
      // Bold and italic only. Underline is how this design system marks links
      // (foundation/_reset.scss underlines every `a`), so an underline mark
      // inside a panel would read as a link that does not click. Code,
      // superscript and subscript have no styling anywhere.
      'enabledMarks': ['bold', 'italic'],
      'message': 'Only bold and italic are styled in this panel. Use a link for anything that should be underlined.'
    },
    {
      // Only node types that are genuinely styled *and* belong in a disclosure
      // panel:
      //
      //   unordered-list / ordered-list — styled by the `.sd-rich-text` rules in
      //     foundation/_layout.scss (indent, list type scale, spacing between
      //     items). An FAQ answer that walks through the steps of a home sleep
      //     test needs these.
      //   hyperlink — styled in foundation/_reset.scss (--sd-primary-70,
      //     underline, hover state).
      //
      // Excluded on purpose:
      //
      //   heading-1..6 — the item's own Title is already the panel's heading.
      //     A heading inside the panel duplicates it, and the reset sizes h3 at
      //     Title / Small, which would out-shout the trigger it sits under.
      //   hr — the accordion already draws Divider rules between items, so an
      //     editor-inserted rule inside a panel reads as an item boundary that
      //     is not there.
      //   blockquote — no pull quote exists in either Figma frame; a panel is a
      //     short answer, not an article.
      //   tables, embedded entries, embedded assets, entry/asset hyperlinks —
      //     nothing renders them here.
      //
      // Paragraphs and plain text are always available and are not listed.
      'enabledNodeTypes': [
        'unordered-list',
        'ordered-list',
        'hyperlink'
      ],
      'message': 'Only lists and links are allowed. Headings, quotes, rules, tables and embedded media are not styled in a disclosure panel.'
    },
    { 'nodes': {} }
  ])

  disclosureItem.changeFieldControl('title', 'builtin', 'singleLine', {
    helpText: 'The line that is always visible. A full question in an accordion ("How does the Home Sleep Test process work?"), or a short label in a tab set ("Symptoms"). Keep every item in one set to the same register.'
  })
  disclosureItem.changeFieldControl('body', 'builtin', 'richTextEditor', {
    helpText: 'What is revealed when the item opens. Bold, italic, lists and links only.'
  })

  // No `section` edit here. This is a repeater item, linked from a section, so
  // it must not become something an editor can add straight to a page.
}
