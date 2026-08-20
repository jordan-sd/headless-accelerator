# Disclosure Item

One collapsible title and body pair. Figma: the `FAQ Item` frame inside
`Text / Accordion` (node 3343:4623) and `Text / Tabs` (node 2468:11557).

**This is not a section.** You will not find it in the Components list on a
Section entry, and you should not build one on its own from the entry list. You
create Disclosure Items from inside the section that holds them, in the order
they should appear.

Both Figma designs — the stacked FAQ accordion and the left-justified tab set —
are the same content: a line you can always see, and a panel that opens when you
click it. That is why they share one item type, and why the section that holds
them decides which of the two presentations you get. Your job here is the words.

## Fields

| Field | Type | Required | Notes |
|---|---|---|---|
| Title | Short text | Yes | The always-visible line. The display name of the entry. |
| Body | Rich text | Yes | What is revealed when the item opens. See the restrictions below. |

There is no ordering field. Items appear in the order they are listed on the
parent section — drag them there to reorder.

There is no open/closed field, no chevron setting and no divider setting. The
section handles which item starts open and draws the chevrons and rules.

### Title

In an accordion this is the question, written as a full sentence:

> How does the Home Sleep Test process work?

In a tab set it is a short label, usually one word:

> Symptoms

Both are correct — the field serves both presentations, which is why it is
called *Title* and not *Question*. What matters is that **every item in one set
is written in the same register.** A set of three one-word tabs with a full
sentence in the middle of it reads as a mistake.

Plain text only. No bold, no links, no line breaks — this line is the button you
click to open the panel, and formatting inside a button does not survive
assistive technology cleanly. It is also read out as the panel's heading, so
write it so it makes sense on its own.

Short titles keep a tab row on one line. Long questions wrap fine in an
accordion. There is no hard limit beyond the 256 characters a short text field
allows.

### Body

Rich text, restricted to what a disclosure panel actually styles:

**Allowed** — bold, italic; bulleted and numbered lists; links.

**Not allowed** — headings, quotes, horizontal rules, tables, images, embedded
entries, underline.

The reasons, since they come up:

- **Headings.** The Title above the panel is already the heading for this
  content. A heading inside the panel duplicates it and renders larger than the
  line that opens it.
- **Horizontal rules.** The accordion already draws a rule between items. One
  inside a panel looks like the panel has ended when it has not.
- **Underline.** Underlined text means "link" everywhere else on the site.
  Underline something that is not a link and people will click it. Use bold.
- **Quotes, tables, images and embedded entries.** Nothing in either Figma frame
  renders these, so they would come out unstyled. If an answer needs a table or
  an image, it is probably a section of its own rather than an FAQ answer.

Keep answers short. A panel that opens onto six paragraphs is a page, and people
scanning an FAQ will not read it. Lists are the exception — a numbered list is
the right shape for "how does the process work".

## What this item does not control

Background colour, the space above and below, and the width of the block belong
to the **Section** entry the accordion or tab set sits inside. Whether the set
renders as stacked disclosures or as a row of tabs, and whether the first item
starts open, belong to that section too.

## Example

An accordion set:

1. Title: `How does the Home Sleep Test process work?`
   Body: one paragraph, then a numbered list of the three steps.
2. Title: `What are the WatchPAT One product details?`
   Body: two short paragraphs, with a link to the product page.
3. Title: `Will the sleep study cause sleep problems?`
   Body: one paragraph.

A tab set, same content type:

1. Title: `Symptoms` — Body: one paragraph.
2. Title: `Risks` — Body: one paragraph.
3. Title: `Treatment` — Body: one paragraph and a link.
