# Text / Comparison

A comparison band: a centred two-run heading over an optional subhead, then rows
of attributes set against two or more columns. One content type covers four
presentations — two facing panels, two summary cards, a descriptive table and an
icon-only table.

Figma: `Text / Comparison` (node `3332:2586`).
Content type id: `textComparison`.
Migration: `contentful-migrations/42_textComparison.js`.

Use it when the point is "this versus that". For a single list of features with
no comparison, use **Text / List**. For copy beside an image, **Media /
Content+Media**.

## Reaching the four Figma variants

| Figma frame | Presentation |
|---|---|
| Comparison-Versus | `Versus` |
| Comparison-Cards | `Cards` |
| Comparison-Descriptive Table | `Descriptive Table` |
| Comparison-Simple Table | `Simple Table` |

All four read the **same** Comparison Table content, so you can switch between
them without re-entering the data. What changes is which parts of it are drawn —
see [Which presentation uses which keys](#which-presentation-uses-which-keys).

There is no mobile setting. Each presentation is drawn at 1440 and 390 in Figma
and the styles switch at 1080px on their own: Cards stack, the "VS" disappears,
the corner radius steps down, the tables narrow.

## What it looks like

The heading is one sentence in two faces: the **Heading** words in the
sans-serif face in brand ink, then the **Heading Emphasis** words continuing the
same sentence in the serif face filled with the brand gradient. The **Subhead**
sits centred underneath.

```
Versus                                    Cards
   Better sleep starts here                  Better sleep starts here
   ^^^^^^^^^^^^^^^^^^^^^^^^                  ^^^^^^^^^^^^^^^^^^^^^^^^

 .-------------.      .-------------.      .--------------.  .--------------.
 | Sleep Doctor|      | Walk-in     |      | [icon]       |  | [icon]       |
 | ======      |  VS  | ======      |      | Sleep Doctor |  | Walk-in      |
 | (v) Row 1   |      | (x) Row 1   |      | ======       |  | ======       |
 | (v) Row 2   |      | (x) Row 2   |      | summary line |  | summary line |
 | (v) Row 3   |      | (x) Row 3   |      |  o  Row 1    |  |  o  Row 1    |
 '-------------'      '-------------'      |  o  Row 2    |  |  o  Row 2    |
                                           '--------------'  '--------------'

Descriptive Table                         Simple Table
                .------------.                        .------.
                |Sleep Doctor|  Walk-in               |[logo]|  Brand B  Brand C
 Row label 1    | (v) Value  |  (x) Value             | (v)  |    (v)      (x)
 Row label 2    | (v) Value  |  (v) Value             | (v)  |    (~)      (x)
 Row label 3    | (v) Value  |  (x) Value             | (v)  |    (x)      (x)
                '------------'                        '------'
```

`(v)` is a tick, `(x)` a cross, `(~)` a grey "partly" tick, `o` a dot bullet. The
highlighted column is the tinted one with the border and shadow.

Both Table presentations render a genuine HTML `<table>`: the column headers are
`<th scope="col">` and each row label is `<th scope="row">`, so a screen reader
announces "Row label 1, Sleep Doctor, Yes". `Versus` and `Cards` are not tabular
on the page — each column becomes a panel with its cells as a list.

## Fields

| Field | Type | Required | Default |
|---|---|---|---|
| Presentation | Short text (dropdown) | **Yes** | `Versus` |
| Heading | Short text | **Yes** | — |
| Heading Emphasis | Short text | No | — |
| Subhead | Long text | No | — |
| Comparison Table | JSON object | **Yes** | — |
| Column Images | Media, many (images) | No | — |

### presentation — "Presentation"

Symbol, **required**, defaults to `Versus`. Valid values: `Versus`, `Cards`,
`Descriptive Table`, `Simple Table`.

- **`Versus`** — two facing panels with a large "VS" between them at desktop.
  Every row is a bold cell **title** over a line of cell **value** copy, with a
  tick or a cross beside it. Drawn with **2 columns**.
- **`Cards`** — two cards, each with an icon, a title, a bold summary line and a
  dot-bulleted list of cell values. The cards sit side by side at desktop and
  stack on mobile. Drawn with **2 columns**.
- **`Descriptive Table`** — a white table card: a left label column plus value
  columns, each cell showing an icon **and** a short text value. Drawn with **2
  value columns**.
- **`Simple Table`** — an icon-only matrix: a left label column plus up to four
  product columns, the first headed by a logo image. Cell text is not drawn here,
  only the tick / partly / cross marker. Drawn with **4 columns**.

Required because all four are real, drawn treatments and there is no undrawn
fallback. New entries arrive as `Versus`.

There is no colour, size or icon picker. Which column is emphasised is yours to
choose (`highlight`, below); what the emphasis looks like is fixed in SCSS.

### heading — "Heading"

Symbol, **required**. The first run of the headline, in the sans-serif face in
brand ink. Also the entry name in the Contentful entry list and in the Section's
reference picker, so make it recognisable.

### headingEmphasis — "Heading Emphasis"

Symbol, optional, max 80 characters. The closing words of the **same** sentence,
in the serif face filled with the brand gradient. Write it as a continuation:
Heading `Better sleep starts` + Emphasis `here`. Leave it empty and the heading
renders in one face.

### subhead — "Subhead"

Long text, optional, max 300 characters. One centred supporting line under the
heading. Plain text — no links, no formatting, no lists.

### table — "Comparison Table"

JSON object, **required**. This is the comparison itself.

It is a JSON field rather than a list of linked entries because the space is at
its content type limit and a table of rows and cells would need one or two of the
remaining slots. The consequence for you: **there is no validation, no picker and
no preview.** A missing bracket or a misspelled key is a broken section that only
shows up on the page. Copy the example below and edit it rather than typing a new
document from scratch.

#### Shape

```json
{
  "columns": [ { "label": "...", "highlight": true, "summary": "..." } ],
  "rows":    [ { "label": "...", "cells": [ { "state": "yes", "title": "...", "value": "..." } ] } ]
}
```

**`columns`** — the things being compared, left to right.

| Key | Required | What it does |
|---|---|---|
| `label` | Yes | The panel title (Versus), card title (Cards) or column header (both Tables). Also the accessible name when a Column Image logo is drawn in its place. |
| `highlight` | No (default `false`) | Marks the emphasised column: the tinted panel or card in Versus/Cards, the tinted first column in both Tables. Set it on **at most one** column. |
| `summary` | No | **Cards only** — the bold line under the card title. Ignored by the other three. |

**`rows`** — the attributes being compared, top to bottom.

| Key | Required | What it does |
|---|---|---|
| `label` | Tables only | The row attribute, rendered as `<th scope="row">`. Ignored by Versus and Cards, whose rows carry their own per-cell `title` instead. |
| `cells` | Yes | One cell per column, **in the same order as `columns`**. A short row is padded with blanks; extra cells are dropped. |

**`cells`** — one cell is one column's answer to one row.

| Key | Required | What it does |
|---|---|---|
| `state` | Tables and Versus | `"yes"`, `"partly"` or `"no"`. Chooses the marker: tick, grey tick, cross. Cards ignores it and dots every row from its column's `highlight`. `"partly"` is only drawn by Simple Table; elsewhere it renders as `"no"`. |
| `title` | No | **Versus only** — the bold first line of the feature row, above `value`. |
| `value` | Versus, Cards, Descriptive Table | The cell text. Simple Table is icon-only and ignores it. |

Everything is a plain string. There is no rich text and no link inside a cell —
neither is drawn in Figma.

#### How many rows and columns

| Presentation | Columns | Rows drawn in Figma |
|---|---|---|
| `Versus` | 2 | 3 |
| `Cards` | 2 | 2–4 |
| `Descriptive Table` | 2 | 3–4 |
| `Simple Table` | 2–4 | 5 |

Contentful cannot enforce this on a JSON field, so the renderer caps columns at
four and drops the rest. Going past the drawn counts is a design change: five
columns overflows the grid, and the mobile Simple Table is already at its width
limit with four.

#### Worked example — copy this

Two columns, three rows, with everything any presentation can read filled in.
Paste it into the JSON editor and edit the strings.

```json
{
  "columns": [
    {
      "label": "Sleep Doctor",
      "highlight": true,
      "summary": "One plan, one clinician, start to finish"
    },
    {
      "label": "A walk-in clinic",
      "summary": "Whoever is on shift today"
    }
  ],
  "rows": [
    {
      "label": "Board-certified sleep physician",
      "cells": [
        {
          "state": "yes",
          "title": "Always included",
          "value": "Every plan is reviewed by a sleep physician."
        },
        {
          "state": "no",
          "title": "Not guaranteed",
          "value": "You see whichever clinician is available."
        }
      ]
    },
    {
      "label": "Test from home",
      "cells": [
        {
          "state": "yes",
          "title": "Home sleep study",
          "value": "The kit ships to you and goes back by post."
        },
        {
          "state": "partly",
          "title": "Overnight visit",
          "value": "Most testing happens in a sleep lab."
        }
      ]
    },
    {
      "label": "Follow-up appointments",
      "cells": [
        {
          "state": "yes",
          "title": "Included for 12 months",
          "value": "Message your clinician whenever something changes."
        },
        {
          "state": "no",
          "title": "Billed each time",
          "value": "Every visit is a new appointment and a new charge."
        }
      ]
    }
  ]
}
```

To take that to `Simple Table`, add two more objects to `columns` and two more
cells to every row, keeping the order the same. `title` and `value` stay in the
document harmlessly — Simple Table draws the markers only, so nothing changes on
the page if you later switch back to Versus.

#### Common mistakes

- **A row with the wrong number of cells.** The column a cell lands in is its
  position in `cells`, not anything in the cell. Count them.
- **`"state": "Yes"`.** The values are lower case: `yes`, `partly`, `no`.
- **`highlight` on both columns.** Nothing is emphasised if everything is. Pick
  one, or leave it off entirely.
- **A trailing comma** after the last item in a list or object. JSON rejects it
  and Contentful will not save the field.
- **Row labels written for `Versus`.** Versus never draws them; put that wording
  in each cell's `title` instead.

### columnImages — "Column Images"

Array of asset links, optional, images only, up to **4**.

Positional against `table.columns`: the first asset belongs to the first column.

- **`Cards`** draws each one as the 64px (48px on mobile) icon above the card
  title. Supply an image for **both** cards or neither — one missing icon leaves
  the two cards misaligned.
- **`Simple Table`** draws the first asset as the logo in the first column's
  header slot, replacing that column's `label` text. The `label` is still
  required: it becomes the accessible name.
- **`Versus`** and **`Descriptive Table`** draw no column artwork and ignore this
  field.

Use square SVGs for Cards icons, and an SVG or transparent PNG for a Simple
Table logo (drawn at 106x48 desktop / 97x44 mobile). Write the alt text in each
asset's own **Description** field — leave it empty for a purely decorative Cards
icon, and use the brand name for a logo.

## Which presentation uses which keys

| | `Versus` | `Cards` | `Descriptive Table` | `Simple Table` |
|---|---|---|---|---|
| `columns[].label` | panel title | card title | column header | column header (or logo alt) |
| `columns[].highlight` | tinted panel | tinted card | tinted column | tinted column |
| `columns[].summary` | — | bold summary line | — | — |
| `rows[].label` | — | — | `<th scope="row">` | `<th scope="row">` |
| `cells[].state` | tick / cross | — (dot per column) | tick / cross | tick / partly / cross |
| `cells[].title` | bold row line | — | — | — |
| `cells[].value` | row copy | list row | cell text | — |
| Column Images | — | card icon | — | first column logo |

Unused keys are ignored, never an error, so one document can serve every
presentation.

## Accessibility

- Both Table presentations render a real `<table>` with `<th scope="col">`
  headers and `<th scope="row">` row labels. That is what lets a screen reader
  read a cell back with the row and column it belongs to, which is the entire
  point of a comparison.
- `Simple Table` cells show only an icon, so each one also carries visually
  hidden text — "Yes", "Partly", "No". You do not write that; it comes from
  `state`. It is another reason `state` must be spelled correctly.
- `Versus` and `Cards` render as panels with lists, not as a table, because
  their rows are not aligned attributes on the page.
- Do not encode meaning in a colour or a word like "green column" in your copy.
  The markers and the tint are the same in every entry and are not described to
  the editor as choices.

## Nothing here is clickable

No hover, focus, active or disabled state exists anywhere in the Figma section,
and no panel, card, column or icon is a link or a button. There is deliberately
no link field on a cell or a column. A clickable column, or a swipeable mobile
table, is an undesigned treatment: it goes back to the designer before it is
built.

## What this section does *not* control

- **The band around it** — background colour, the space above and below, and how
  wide the content runs belong to the **Section** entry this one sits inside.
- **Colour of anything** — the per-presentation background, the tinted highlight
  surfaces, the tick and cross colours, the gradient on the heading and on the
  rules under the panel titles. All design tokens.
- **The markers.** Which icon a cell gets comes from `state` and the column's
  `highlight`. There is no icon picker.
- **Corner radii, shadows, borders**, and every gap and pad in the layout.
- **Type sizes and faces.** Fixed per presentation, at both widths.
- **Mobile.** There is no mobile setting. Cards stack, the "VS" drops out and
  the tables narrow at 1080px on their own.

## Adding one to a page

1. Upload any Cards icons or the Simple Table logo as assets first, and write
   their Description text.
2. Open the **Page** entry and add a new **Section** to its section list.
3. On the Section, set the surface, spacing and width for the band.
4. In the Section's **Components** field, add a new **Text / Comparison** entry.
5. Choose the **Presentation**, then write the **Heading**, **Heading Emphasis**
   and **Subhead**.
6. Paste the worked example into **Comparison Table** and edit it. Check every
   row has one cell per column before saving.
7. Add **Column Images** if you chose `Cards` or `Simple Table`, in column order.
8. Publish the assets, the Text / Comparison entry **and** the Section — an
   unpublished child does not appear on the live page.

## Applying the schema change

The content type is created by `contentful-migrations/42_textComparison.js`:

```bash
npm run migrate -- 42
```

That migration also re-registers the section wrapper's **Components** field to
accept `textContent`, `textHeaderSubhead`, `mediaTiles`, `textDisclosure`,
`trustTeam`, `mediaMulticolumn`, `mediaContentMedia`, `mediaVideo`, `textList`
and `textComparison`. Run it in every environment before deploying: Contentful's
GraphQL API fails the whole page query — while still returning HTTP 200 with a
`null` `data` — if it is asked for a content type or field the environment does
not have, and the page then renders with no sections at all.
