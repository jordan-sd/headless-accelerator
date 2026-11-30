# Text / List

A stacked list of rows. Each row has a marker on the left — a numbered pill or an
icon — and two lines of text on the right: a bold row heading over a paragraph of
copy.

Figma: `Text / List` (node `2736:3088`).
Content type id: `textList`.
Migration: `contentful-migrations/41_textList.js`.

## Reaching the two Figma variants

| Figma frame | Row Marker |
|---|---|
| List-Numbers | `Numbers` |
| List-Icons | `Icons` |

That is the whole variant story. Everything else in the two frames — spacing,
type sizes, text colours, layout — is identical, and both frames are drawn at
desktop and mobile with the same structure. There is no mobile setting: the row
keeps the marker beside the text at every width and the design system switches
the sizes at 1080px on its own.

## What it looks like

**Row Marker: `Numbers`** — a filled pill with the row's number in it. The
numbers come from the order of the Rows list.

```
   ( 1 )   Book your consult
           Pick a time that suits you and tell us what
           is keeping you awake.

   ( 2 )   Meet your specialist
           A board-certified clinician reviews your
           answers before the call.

   ( 3 )   Start your plan
           Your plan arrives within 48 hours, with
           follow-up built in.
```

**Row Marker: `Icons`** — the row's own image sits where the pill would be, with
no pill behind it.

```
   [icon]  Prescription Required
           A prescription is needed before we can ship
           a CPAP machine.

   [icon]  Medical consultation
           Talk to a sleep specialist by video, usually
           within one business day.

   [icon]  Virtual Seminar
           Join a live session and ask questions in
           real time.
```

There is no heading, eyebrow or intro line inside this section — it is the list
and nothing else. If you want a heading above it, add a **Text / Header +
Subhead** entry above this one inside the same Section.

## Fields

| Field | Type | Required | Default |
|---|---|---|---|
| Internal Name | Short text | **Yes** | — |
| Row Marker | Short text (dropdown) | **Yes** | `Numbers` |
| Rows | References, many (`Media Item`) | **Yes** | — |

### title — "Internal Name"

Symbol, **required**, up to 120 characters. **Not shown on the page.**

This section draws no heading, so there is no rendered text to name the entry
with. Contentful still needs something to label the entry in the entry list and
in the Section's reference picker, and this is it. Write something you will
recognise later — `Home — how it works, 6 steps` beats `List`.

If you were looking for a field to put a visible heading in, there isn't one on
purpose. Add a **Text / Header + Subhead** entry above this one in the same
Section's Components list.

### marker — "Row Marker"

Symbol, **required**, defaults to `Numbers`. Valid values: `Numbers`, `Icons`.

- **`Numbers`** — each row gets a round filled pill with its number in it. The
  list is announced to screen readers as an ordered list.
- **`Icons`** — each row shows its own **Image** in place of the pill, with no
  background behind it. The list is announced as an unordered list.

Required because both are real, drawn treatments and there is no "unmarked"
drawing to fall back to. New entries arrive as `Numbers`.

**The numbers are not a field.** The first row is 1, the second is 2, and so on,
counted from the order of the Rows list. Reorder the rows and they renumber
themselves — there is deliberately no number field on `Media Item`, because it
would let you save 1 / 2 / 2 or leave the numbers stale after a drag. If you need
a list that starts at something other than 1, that is a design change; talk to a
designer.

**Before you choose `Icons`, give every row an image.** A row with no image
renders with an empty marker box and the text out of line with its neighbours.
Switching an existing `Numbers` list to `Icons` is the usual way this goes wrong.

**On the Dark surface, upload a light icon.** The icon is an image file, so the
section cannot recolour it to suit the band it lands on — whatever colour is in
the file is the colour on the page. The library's icons are drawn in the brand
indigo, which is also the Dark surface's background, so an indigo icon on a Dark
band is invisible. If this list sits in a Dark Section and you are using `Icons`,
upload a white or light version of each icon to those rows. Numbers are safe on
every surface; only `Icons` needs this.

The pill's colours and size, the icon box size, and the glyph colour are fixed in
SCSS. There is no colour or size picker.

### items — "Rows"

Array of references to **Media Item** entries. **Required**, between **2 and 10**
rows.

Each row is one `mediaItem`:

| Media Item field | What it carries here |
|---|---|
| Title | The row heading — `Prescription Required`. Required on every row |
| Body | The paragraph under the heading. Both Figma variants draw it, so fill it in unless you mean a heading on its own |
| Image | The row icon. Drawn **only** when Row Marker is `Icons`; ignored by `Numbers` |
| Link Label / Link URL | **Not used here.** Leave both empty |

- Only `mediaItem` entries can be added. Create them from inside this field —
  they are not sections and cannot be placed on a page on their own.
- **The order of this list is the order on the page**, and with `Numbers` it is
  also the numbering. Drag to reorder.
- Icons should be **square SVGs** of roughly matching visual weight; the icon is
  drawn at the full size of its box and its own artwork provides the inset, so
  do not add padding to the file.
- Write the alt text in the asset's **Description** field, on the asset itself.
  For a purely decorative row icon, leave the Description empty.
- Two is the minimum: one row is not a list — use **Text / Content** for a
  single heading and paragraph.
- Ten is the maximum, and the reason is length, not the numbers. The Figma frames
  run to six rows (Numbers) and three (Icons), and past ten the stack stops
  reading as a single list — that content wants a different section (**Text /
  Disclosure**, or a page of its own), not a longer list. A two-digit `10` fits
  the pill and renders correctly.

Media Items are ordinary entries, so the same row can be linked from more than
one section. Editing it changes both — check the entry's **Links** tab before you
change a shared one.

## Rows are not clickable

No hover, focus, active or visited state is drawn anywhere in this section, and
no row in Figma is a link or a button. That is why the **Link Label** and **Link
URL** fields on `Media Item` are documented as unused here — they exist for
Media / Tiles and Media / Multicolumn. Fill them in and nothing happens.

A clickable list row is an undesigned treatment. If you need one, it goes back to
the designer before it is built, not into these fields.

## What this section does *not* control

- **The band around it** — background colour, the space above and below, and how
  wide the content runs belong to the **Section** entry this one sits inside.
- **The numerals**, and whether the list is an ordered or unordered list. Both
  follow from **Row Marker** and the order of the Rows list.
- **Marker geometry and colour** — the pill size and radius, its fill, the number
  colour, the icon box size and the glyph colour. All design tokens, all SCSS.
- **Type sizes and text colours** for the row heading and the row copy. Fixed,
  and identical in both variants. The row heading follows the surface: brand
  indigo on the light bands, and the footer's warm accent on **Dark**, where the
  indigo would be the background colour.
- **Every gap and pad** — between rows, between marker and text, and between a
  row heading and its copy.
- **Mobile.** There is no mobile setting and no separate mobile arrangement to
  choose: the layout is the same at every width and only the sizes step, at
  1080px.

## Adding one to a page

1. Open the **Page** entry and add a new **Section** to its section list.
2. On the Section, set the surface, spacing and width for the band.
3. In the Section's **Components** field, add a new **Text / List** entry.
4. Give it an **Internal Name**, then choose a **Row Marker**.
5. Add your rows as **Media Item** entries, in the order they should read. Fill
   in Title and Body on each, plus Image if you chose `Icons`.
6. Publish the Media Items, the Text / List entry **and** the Section — an
   unpublished child does not appear on the live page.

## Applying the schema change

The content type is created by `contentful-migrations/41_textList.js`:

```bash
npm run migrate -- 41
```

That migration also re-registers the section wrapper's **Components** field to
accept `textContent`, `textHeaderSubhead`, `mediaTiles`, `textDisclosure`,
`trustTeam`, `mediaMulticolumn`, `mediaContentMedia`, `mediaVideo` and
`textList`. Migration `31` must have run first — it creates the `mediaItem` type
this one links to. Run it in every environment before deploying: Contentful's
GraphQL API fails the whole page query if it is asked for a content type or field
the environment does not have.
