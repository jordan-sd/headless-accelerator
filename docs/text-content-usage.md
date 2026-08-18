# Text / Content

A heading over body copy. Figma: `Text / Content` (node 2465:11498).

Use it for standalone prose on a page — an introduction, an explanation, a block
of guidance. For a large centred statement with a supporting line, use
[Text / Header+Subhead](./text-header-subhead-usage.md) instead.

## Fields

| Field | Type | Required | Notes |
|---|---|---|---|
| Heading | Short text | Yes | The main heading. Renders as a level-2 heading. |
| Heading Lead-in | Short text | No | Optional. Renders in brand colour immediately *before* the heading, as one continuous sentence. |
| Body | Rich text | Yes | The copy. See the restrictions below. |
| Size | Short text | No | `Large` or `Small`. Defaults to `Large`. |

### Heading and Heading Lead-in

These form a single sentence, with the lead-in coloured and the heading in the
body ink. Figma's example reads:

> **Sleep apnea is increasingly common** and very treatable

where *Sleep apnea is increasingly common* is the lead-in and *and very
treatable* is the heading. Write them so they run together — the lead-in is not
a separate label or eyebrow.

Leave the lead-in empty and the heading renders on its own, which is fine.

Both are one heading to a screen reader, which is what they read as.

### Body

Rich text, but deliberately restricted to what this section actually styles:

**Allowed** — bold, italic, underline; heading 3, heading 4; bulleted and
numbered lists; horizontal rule; quote; links.

**Not allowed** — heading 1 and 2 (the section already has its heading, and
skipping levels breaks the document outline), images, embedded entries, tables.
If you need those, the content probably belongs in a different section.

### Size

`Large` and `Small` are the two variants Figma publishes. They change the heading
and body type sizes together:

| | Heading | Body |
|---|---|---|
| Large | Title / Medium | Paragraph / Large |
| Small | Title / Small | Paragraph / Medium |

Both step down automatically on mobile. Pick `Small` when the section sits inside
a denser page and should not compete with the page heading.

## What this section does not control

Background colour, the space above and below, and whether the content is held to
960px or spans the viewport all belong to the **Section** entry this one sits
inside. Set them there — you will not find them on this content type.

The heading's brand colour adapts to the surface you choose, so the lead-in stays
readable on a dark band.

## Example

- Section — Surface: `White`, Spacing: `Large`, Width: `Contained`
- Text / Content — Size: `Large`
  - Heading Lead-in: `Sleep apnea is increasingly common`
  - Heading: `and very treatable`
  - Body: two short paragraphs
