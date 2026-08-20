# Media / Tiles

A stat band: a centred two-line heading, one photo, and a grid of number-and-label
tiles beside it. Use it to put hard numbers on a claim — patients seen, price
difference, satisfaction score. Nothing in it is clickable by design, and there is
no body copy: if you need paragraphs, use **Text / Content**, and if you need a
heading and a supporting line on their own, use **Text / Header+Subhead**.

Figma: `Media / Tiles` (node 3312:1912).
Content type id: `mediaTiles`.
Migration: `contentful-migrations/34_mediaTiles.js`.

## What it looks like

The heading is one sentence in two faces: the **Heading** words in the
sans-serif face in brand ink, then the **Heading Emphasis** words continuing the
same sentence in the serif face filled with the brand gradient. The optional
**Subhead** sits under it. Below that, the **Image** and the **Tiles** sit side
by side on desktop, two tiles per row.

```
                     Real results for a
                   better quality of life
                   ^^^^^^^^^^^^^^^^^^^^^^ Heading Emphasis (serif, gradient)

                   ( optional Subhead line )

     .-----------.        [icon]        [icon]
    (             )        55k+          16x
    (   Image     )     patients      cheaper
    (             )     consulted     than a lab
     `-----------'
                          [icon]        [icon]
                           96%           50
                         patient        states
                       satisfaction     served
```

On mobile everything stacks and centres: heading, subhead, photo, then the
tiles — still two per row. **Image Position has no effect on mobile**; the photo
is above the tiles either way.

## Fields

- **heading** (Symbol, **Required**): The opening words of the heading, in the
  sans-serif face. This is also the entry's display title in the Contentful entry
  list, so make it recognisable.
- **headingEmphasis** (Symbol, Optional): The closing words of the same sentence,
  in the serif face with the brand gradient. Write it as a continuation, not a
  repeat — `heading` = "Real results for a", `headingEmphasis` = "better quality
  of life". Leave it empty for a plain single-face heading.
- **subhead** (Text, Optional, max 300 characters): A supporting line under the
  heading. Plain text only — no links, no bold, no lists. **Figma hides this in
  every frame**, so leave it empty unless you have a reason: the design is drawn
  as heading-then-photo. Fill it in and the line appears with the correct spacing.
- **image** (Asset, **Required**, images only): The photo beside the tiles.
  Upload a **square** image — it is cropped to a square and rounded, so anything
  important near the edges gets cut. Write the alt text in the **asset's own
  Description field**; that is what screen readers read.
- **imagePosition** (Symbol, Optional, defaults to `Image Left`): Which side the
  photo sits on at desktop width. Valid values: `Image Left`, `Image Right`.
  - `Image Left` — photo on the left, tiles on the right. The Figma default.
  - `Image Right` — photo on the right, tiles on the left. Useful for alternating
    with the section above or below it.

  No effect below the desktop breakpoint. The photo's corner rounding follows the
  position and is not editable.
- **tiles** (Array of references to **Media Item**, **Required**, 2 to 4 entries):
  The stats, in reading order. They lay out two per row, so four fills the grid
  and an odd count leaves a gap in the last row. Only **Media Item** entries can
  be added.

### How a Media Item maps onto a tile

Each tile uses three of the Media Item fields and ignores the rest:

| Media Item field | On a tile |
|---|---|
| **title** | The number — `55k+`, `16x`, `96%`, `50`. Large serif type. |
| **body** | The label under it — `patients consulted`, `states served`. |
| **image** | The icon above the number. Upload an SVG; it is drawn at 48x48 with the brand gradient. |
| **linkLabel** / **linkUrl** | Ignored. Tiles in this section are not clickable. |

Because **title** is the Media Item's display name, an entry list shows `96%`
rather than `patient satisfaction`. That is expected — the number is what the
tile leads with. Media Items are shared, so check whether a suitable one already
exists before creating another, and remember that editing one changes every
section that links to it.

Full field reference: [`docs/media-item-usage.md`](./media-item-usage.md).

## What this section does *not* control

The band around the section — background colour, top and bottom spacing, content
width — belongs to the **Section** entry this one sits inside. Change the look of
the band there.

There is no field for fonts, colours, the heading gradient, the icon gradient,
the photo size or its corner rounding. Those come from the design system and are
the same everywhere this section is used. There is also no field for the tile
count per row: it is two per row at every width.

## Adding one to a page

1. Create the **Media Item** entries for your stats first — one per tile, with
   the number in **Title**, the label in **Body** and the icon in **Image**.
2. Open the **Page** entry and add a new **Section** to its section list.
3. On the Section, set the surface, spacing and width you want for the band.
4. In the Section's **Components** field, add a new **Media / Tiles** entry, fill
   in the heading, pick the photo, choose the image position, and link the Media
   Items in the order they should read.
5. Publish the Media Items, the Media / Tiles entry *and* the Section — an
   unpublished child does not appear on the live page.

## Applying the schema change

The content type is created by `contentful-migrations/34_mediaTiles.js`:

```bash
npm run migrate -- 34
```

That migration also re-registers the section wrapper's **Components** field to
accept `textContent`, `textHeaderSubhead` and `mediaTiles`. Run it in every
environment before deploying, and run migration `31` first if the environment has
not seen it — `mediaTiles` validates its tiles against `mediaItem`, and
Contentful's GraphQL API fails the whole page query if it is asked for a content
type or field the environment does not have.
