# Media / Multicolumn

A centred two-part heading over a row of repeated items: numbered steps, image
columns, cards, or a swipeable card rail. One content type covers all eight drawn
variants — you reach them by combining four fields, not by picking one of eight
names.

Figma: `Media / Multicolumn` (node 2215:4089).
Content type id: `mediaMulticolumn`.
Migration: `contentful-migrations/38_mediaMulticolumn.js`.

## Reaching the eight Figma variants

| Figma variant | Presentation | Show Step Numbers | Show Item Media | Columns |
|---|---|---|---|---|
| Multicolumn-Number | `Columns` | on | off | 3 |
| Multicolumn-Media | `Columns` | off | on | 3 |
| Multicolumn-Number + Media | `Columns` | on | on | 3 |
| Multicolumn-Media Cards | `Cards` | off | on | 3 |
| Multicolumn-Full Image Cards | `Cards` | off | on | 4 |
| Multicolumn-Carousel | `Carousel` | off | on | 4 |
| Multicolumn-Content Cards | `Cards` | off | off | 2 |
| Multicolumn-Framed Image Cards | `Framed Cards` | off | on | 4 |

Media Cards and Full Image Cards are the same card pattern drawn twice, at two
viewports and two column counts — that is why they share a row.

Every combination not in the table still renders; it is simply one the designer
has not drawn yet. Numbered cards, for example, are legal but untested.

## What it looks like

The heading is written in two parts. The first renders in the sans-serif face,
the second in a serif face filled with the brand gradient. You supply the words;
the faces, colours and sizes are fixed in SCSS.

**Presentation: Columns, Show Step Numbers on, Show Item Media off** — the
numbered-steps look. The badges are numbered from the order of your Items list.

```
                        How Sleep Doctor works
                Three steps from question to plan.

        ( 1 )                 ( 2 )                 ( 3 )
   Describe your sleep   Meet your specialist  Start your plan
   Once you schedule     A board-certified     Your plan arrives
   your consult, ...     clinician reads ...   within 48 hours ...
```

**Presentation: Columns, Show Item Media on** — the same row with the photo in
place of (or above) the badge. Turn both switches on for the Number + Media
variant, where the badge overlaps the top edge of the image on mobile.

```
   [   image   ]         [   image   ]         [   image   ]
   Describe your         Meet your             Start your
   sleep issue           specialist            plan
   Once you schedule     A board-certified     Your plan
   your consult, ...     clinician ...         arrives ...
```

**Presentation: Cards, Show Item Media on** — each item becomes an elevated card
with the image across the top. Four across at `Columns: 4`; at `Columns: 3` and
on mobile the row becomes a swipeable rail with the next card peeking.

```
   ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐
   │  image   │  │  image   │  │  image   │  │  image   │
   ├──────────┤  ├──────────┤  ├──────────┤  ├──────────┤
   │ Card one │  │ Card two │  │ Card 3   │  │ Card 4   │
   └──────────┘  └──────────┘  └──────────┘  └──────────┘
                     ● ○ ○ ○   (mobile only)
```

**Presentation: Cards, Show Item Media off, Columns 2** — the Content Cards look:
two tinted cards side by side, each with a title, a line of copy and a button.
The cards alternate between the two brand tints automatically.

```
   ┌────────────────────────┐  ┌────────────────────────┐
   │ Ready to sleep better? │  │ Questions first?       │
   │ Book a consult with a  │  │ Our team answers in    │
   │ sleep specialist.      │  │ one business day.      │
   │   [ Schedule Now ]     │  │     [ Email Us ]       │
   └────────────────────────┘  └────────────────────────┘
```

**Presentation: Framed Cards** — four short tiles with the image inset in a
gradient-backed frame and a title underneath. On mobile the tiles become a
compact list, image left, title right.

```
                            Discover
                   Find the right sleep support

   ┌────────┐  ┌────────┐  ┌────────┐  ┌────────┐
   │ [img]  │  │ [img]  │  │ [img]  │  │ [img]  │
   │ CPAP   │  │ Pillows│  │ Masks  │  │ Sleep  │
   └────────┘  └────────┘  └────────┘  └────────┘
```

**Presentation: Carousel** — the card row with navigation: prev/next arrows under
the cards on desktop, dots under a swipeable rail on mobile. Carousel cards show
the item's Body copy under the title; plain Cards hide it.

```
   ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐
   │  image   │  │  image   │  │  image   │  │  image   │
   │ Card one │  │ Card two │  │ Card 3   │  │ Card 4   │
   │ short    │  │ short    │  │ short    │  │ short    │
   │ summary  │  │ summary  │  │ summary  │  │ summary  │
   └──────────┘  └──────────┘  └──────────┘  └──────────┘
                     [ < ]  [ > ]
```

Every presentation has a drawn mobile arrangement and switches to it on its own
at 1080px. There is no mobile setting.

## Fields

| Field | Type | Required | Default |
|---|---|---|---|
| Presentation | Short text (dropdown) | **Yes** | `Columns` |
| Show Step Numbers | Boolean | No | off |
| Show Item Media | Boolean | No | on |
| Columns | Integer (dropdown) | No | `3` |
| Eyebrow | Short text | No | — |
| Heading | Short text | **Yes** | — |
| Heading Emphasis | Short text | No | — |
| Subhead | Long text | No | — |
| Items | References, many (`Media Item`) | **Yes** | — |

### presentation

Symbol, **required**, defaults to `Columns`. Valid values: `Columns`, `Cards`,
`Framed Cards`, `Carousel`.

- **`Columns`** — items sit straight on the section background, no card chrome.
  This is the one that draws step number badges.
- **`Cards`** — each item is an elevated white card with the image across the
  top and the text in a padded body. On mobile at 3 columns the row becomes a
  swipeable rail with dots and a peeking card.
- **`Framed Cards`** — short tiles with the image inset in a rounded,
  gradient-backed frame and a title below it. No body copy is drawn. On mobile
  the tiles become a compact list, image left and title right.
- **`Carousel`** — the card row with navigation: two round arrow buttons under
  the cards on desktop, dots under a swipeable rail on mobile. This is the only
  card treatment that shows each item's Body under its title.

Required because all four are real, drawn treatments and there is no sensible
"unset" state. New entries arrive as `Columns`.

Switching an existing entry is safe — the content is the same in all four — but
re-check **Columns** and **Show Step Numbers** afterwards, since a badge only
renders under `Columns` and the card treatments are drawn at 2 or 4 across.

### stepNumbers — "Show Step Numbers"

Boolean, optional, **off** by default.

On, and each item gets a filled pill badge above it with its number in it. Off,
and the badge is not drawn.

**The numbers come from the order of the Items list**, not from a field. The
first item is 1, the second is 2, and so on. Reorder the list and the numbers
renumber themselves. There is deliberately no number field on `Media Item` — it
would let you save 1 / 2 / 2, or leave the numbers stale after a reorder.

Only the `Columns` presentation draws the badges. Turn it on with a card
treatment and nothing changes on the page.

Off by default because six of the eight drawn variants have no badge, and
numbering a set of items that is not a sequence tells the reader something
untrue.

### itemMedia — "Show Item Media"

Boolean, optional, **on** by default.

On, and each item shows its **Image**. Off, and the row is text only — that is
the Content Cards look, where the card carries a title, a line of copy and a
button.

This is a section-level switch, not a per-item one. An item with no image inside
a section with media on leaves a gap; it does not reflow the row. Either give
every item an image or turn the switch off.

### columns

Integer, optional, defaults to `3`. Valid values: `2`, `3`, `4`.

How many items sit across one row at desktop width.

- **2** — the Content Cards width. Two wide cards side by side.
- **3** — the steps and image columns, and the mobile card rail.
- **4** — the Full Image Cards, Carousel and Framed Cards grids.

Mobile ignores this entirely: everything stacks or scrolls below 1080px whatever
you pick. Choose a count that divides your item list evenly or the last row is
short — six items at 4 across leaves two on their own.

### eyebrow

Symbol, optional, up to 60 characters. A short label above the heading. Framed
Cards uses it for `Discover`, rendered in the serif face with the brand gradient.
The Number / Media frames draw a `How it works` eyebrow but switch it off, so
leaving it empty matches those designs.

### heading

Symbol, **required**. The **first part** of the heading, in the sans-serif face.
Every one of the fourteen Figma frames opens with this line, so the section is
broken without it.

This is also the entry's name in the Contentful entry list.

### headingEmphasis

Symbol, optional. The **second part** of the same heading, continuing the same
sentence. It renders in the serif face with the brand gradient across the
letters.

Keep it to one or two words — it is a flourish on the end of the line, not a
second sentence. Leave it empty and the heading renders as one plain run.

### subhead

Long text, optional, up to 300 characters. A centred supporting line under the
heading. Plain text — no links, no formatting, no line breaks that matter.

The Number and Media frames draw it switched off, and Framed Cards has the
eyebrow above the heading and nothing below it. Leave it empty for those and the
header closes up.

### items

Array of references to **Media Item** entries. **Required**, between **2 and 8**
items.

Each column, step or card is one `mediaItem`:

| Media Item field | What it carries here |
|---|---|
| Title | The step or card title — `Describe your sleep issue` |
| Body | The description under it. Hidden by `Cards` and `Framed Cards`; shown by `Columns` and `Carousel` |
| Image | The step image or card photo. Only drawn when **Show Item Media** is on |
| Link Label / Link URL | The button on a Content Card — `Schedule Now` |

- Only `mediaItem` entries can be added. Create them from inside this field —
  they are not sections and cannot be placed on a page on their own.
- **The order of this list is the order on the page**, and it is where the step
  numbers and the carousel dots come from. Drag to reorder.
- **Upload images at the same aspect ratio.** Columns and Carousel crop to 3:2;
  Full Image Cards crops to a square. Anything off-centre loses its subject.
- Write the alt text in the asset's **Description** field, on the asset itself.
- Two is the minimum: one item is not a multicolumn.
- Eight is the maximum: the widest drawn row is four across, and past eight the
  mobile pager stops being usable.

Counts that suit each setup: **Content Cards** is drawn as exactly two.
**Columns** and the mobile card rail are drawn with three. **Full Image Cards**,
**Carousel** and **Framed Cards** are drawn with four. Nothing enforces these
beyond the 2–8 range — a 4-column row with five items simply leaves a gap.

## What this section does *not* control

- **The band around it** — background colour, the space above and below, and how
  wide the content runs belong to the **Section** entry this one sits inside.
- **The step numerals, the carousel dots and the prev/next arrows.** All counted
  from the Items list by the renderer. There is no dot count, no "show arrows"
  switch, and no per-item number.
- **Which card or dot starts active.** The second dot is filled in the Figma
  frame to show the state, not to set one. The rail always starts at the first
  item.
- **Card colours.** The Content Cards alternate between the two brand tints by
  position; there is no colour picker.
- **The heading's faces, the gradients, type sizes, badge shape, image crops,
  card corners, shadows and every gap.** All design, all SCSS, all identical
  everywhere this section is used.
- **Mobile.** There is no separate mobile setting. Every presentation has a drawn
  mobile arrangement and switches to it automatically at 1080px.

## Adding one to a page

1. Open the **Page** entry and add a new **Section** to its section list.
2. On the Section, set the surface, spacing and width for the band.
3. In the Section's **Components** field, add a new **Media / Multicolumn** entry.
4. Choose a **Presentation**, set **Columns**, and set **Show Step Numbers** /
   **Show Item Media** to match the variant you want from the table at the top.
5. Write the **Heading** and **Heading Emphasis** as two halves of one line, then
   add your **Media Item** entries in the order they should read.
6. Publish the Media Items, the Media / Multicolumn entry **and** the Section —
   an unpublished child does not appear on the live page.

## Applying the schema change

The content type is created by `contentful-migrations/38_mediaMulticolumn.js`:

```bash
npm run migrate -- 38
```

That migration also re-registers the section wrapper's **Components** field to
accept `textContent`, `textHeaderSubhead`, `mediaTiles`, `textDisclosure`,
`trustTeam` and `mediaMulticolumn`. Migration `31` must have run
first — it creates the `mediaItem` type this one links to. Run it in every
environment before deploying: Contentful's GraphQL API fails the whole page query
if it is asked for a content type or field the environment does not have.
