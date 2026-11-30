# Trust / Team

Introduces the people behind the service: an optional two-part heading and
subtitle, then a set of profile cards. One content type covers all five drawn
layouts — the **Layout** field decides which one you get.

Figma: `Trust / Team` (node 2297:986).
Content type id: `trustTeam`.
Migration: `contentful-migrations/36_trustTeam.js`.

## What it looks like

The heading is written in two parts. The first part renders in the sans-serif
face, the second in a serif face filled with the brand gradient — that is where
`Hands-on care,` / `not AI` comes from. You supply the words; the faces, colours
and sizes are fixed in SCSS.

**Layout: Horizontal Scroll.** A carousel of round headshots on a tinted band.
Desktop shows four across with prev/next arrows under them; mobile becomes a
swipeable row with dots.

```
                        Hands-on care, not AI
              Real clinicians, reading your results.

     (  o  )     (  o  )     (  o  )     (  o  )
     Tamra Y.    Marcus B.   Elena R.    Priya N.
     Reg. PSGT   Sleep Tech  RN, RPSGT   Care Lead

            Meet the rest of our Clinical Care Team
                        [ < ]  [ > ]
```

**Layout: Stacked Simple.** Full-width rows, headshot left, name and role right.

```
                          Meet the experts

     (  o  )   Dr. Lena Ortiz
               Board-Certified Sleep Physician

     (  o  )   Marcus Bell
               Registered Polysomnographic Technologist
```

**Layout: Two Column.** Two large profiles side by side, stacked on mobile. This
layout draws **no section heading** — leave Heading, Heading Emphasis and Subhead
empty for it.

```
     (   O   )                    (   O   )
     Dr. Lena Ortiz               Marcus Bell
     Sleep Physician              Sleep Technologist
     Read more  v                 Read more  v
```

**Layout: Stacked Cards.** Elevated white cards on a tinted band, photo on the
left and text on the right; on mobile the photo shrinks to a thumbnail beside the
name and everything else stacks under it.

```
                        Sleep Care Advocates

     ┌────────┬──────────────────────────────────────┐
     │        │ Tamra Y.                             │
     │  photo │ Sleep Care Advocate                  │
     │        │ View Full Profile                    │
     └────────┴──────────────────────────────────────┘
```

**Layout: Three Column.** Three profiles across on desktop; on mobile each one
becomes a row with a small round headshot beside the name.

```
                      Your sleep care team
              The people who read and explain your results.

     (  o  )          (  o  )          (  o  )
     Dr. Lena Ortiz   Marcus Bell      Priya N.
     Sleep Physician  Sleep Tech       Care Lead
```

Every layout stacks on mobile on its own. There is no mobile setting.

## Fields

| Field | Type | Required | Default |
|---|---|---|---|
| Layout | Short text (dropdown) | **Yes** | `Horizontal Scroll` |
| Eyebrow | Short text | No | — |
| Heading | Short text | No | — |
| Heading Emphasis | Short text | No | — |
| Subhead | Long text | No | — |
| Carousel Label | Short text | No | — |
| Team Members | References, many (`Media Item`) | **Yes** | — |

### layout

Symbol, **required**, defaults to `Horizontal Scroll`. Valid values:
`Horizontal Scroll`, `Stacked Simple`, `Two Column`, `Stacked Cards`,
`Three Column`.

- **`Horizontal Scroll`** — carousel of round headshots on a tinted band. Best
  for a long list; four fit across on desktop and the rest scroll.
- **`Stacked Simple`** — full-width rows on a plain background. Best for a
  handful of senior people you want read in order.
- **`Two Column`** — two large profiles side by side. Use it with **exactly two**
  members and **no heading**; the design draws neither.
- **`Stacked Cards`** — elevated cards with a photo panel on the left, on a
  tinted band.
- **`Three Column`** — three profiles across. Reads best with a multiple of
  three.

Required because all five are real, drawn layouts and there is no sensible
"unset" state. New entries arrive as `Horizontal Scroll`; change it if you want
another. Switching an existing entry is safe — the content is the same in all
five — but re-check your member count afterwards (see **Team Members**).

### eyebrow

Symbol, optional, up to 60 characters. A short label above the heading, e.g.
`How it works`. The Figma frames draw it but switch it off, so leaving it empty
matches the design. Fill it in and the line appears above the heading.

### heading

Symbol, optional. The **first part** of the heading, rendered in the sans-serif
face — `Hands-on care,`, `Meet the`, `Sleep Care`, `Your`.

Optional only because **Two Column draws no heading at all**. Every other layout
expects one; without it the header block collapses and the section opens straight
into the cards.

This is also the entry's name in the Contentful entry list, so an entry with no
heading shows as *Untitled* there. If you leave it blank on a Two Column, expect
to identify the entry by the Section it sits inside.

### headingEmphasis

Symbol, optional. The **second part** of the same heading, continuing the same
sentence — `not AI`, `experts`, `Advocates`, `sleep care team`. It renders in the
serif face with the brand gradient across the letters.

Keep it to one or two words: it is a flourish on the end of the line, not a
second sentence. Leave it empty and the heading renders as one plain run.

### subhead

Long text, optional, up to 300 characters. A centred supporting line under the
heading. Plain text — no links, no formatting, no line breaks that matter.

Stacked Cards and Two Column draw no subhead, so leave it empty for those.

### carouselLabel

Symbol, optional, up to 80 characters. **Only the Horizontal Scroll layout uses
it.** It is the line above the prev/next arrows under the carousel — in Figma,
`Meet the rest of our Clinical Care Team`.

The other four layouts ignore it. Leave it empty and the arrows sit on their own.

### members

Array of references to **Media Item** entries. **Required**, between **2 and 12**
people.

Each person is one `mediaItem`:

| Media Item field | What it carries here |
|---|---|
| Title | The person's name — `Tamra Y.` |
| Body | Their role — `Reg. Polysomnographic Technologist` |
| Image | The headshot |
| Link Label / Link URL | The profile destination — `View Full Profile` |

- Only `mediaItem` entries can be added. Create them from inside this field —
  they are not sections and cannot be placed on a page on their own.
- **The order of this list is the order on the page.** Drag to reorder.
- **Upload square headshots.** Four of the five layouts crop them to a circle, so
  anything off-centre loses its head. Stacked Cards uses a taller crop.
- Write the alt text in the asset's **Description** field, on the asset itself.
- **The mobile carousel dots are counted from this list.** There is no dot field,
  and adding a person adds a dot.
- Two is the minimum: one profile is a bio block, not a team.
- Twelve is the maximum: past a dozen the mobile dot pagination stops being
  usable and the grid layouts run several rows deep.

Counts that suit each layout: **Two Column** needs exactly two. **Three Column**
reads best in threes. **Horizontal Scroll** is drawn with four and takes more.
**Stacked Simple** and **Stacked Cards** take any number. Nothing enforces these
beyond the 2–12 range — a Three Column with four people simply leaves a gap in
the second row.

## Known gap: there is no bio field

Three of the layouts (Stacked Simple, Two Column, Three Column) draw a
multi-line biography under the role, and Stacked Cards draws five `Label: value`
meta pairs and a pull quote. **None of that copy has a field yet.**

`mediaItem` is shared with Media / Multicolumn and Media / Tiles and has a single
text field, `Body`, which this section spends on the role line. Adding a second
text field to `mediaItem`, or a Team-specific item type, is a content-model
budget decision — the space is on the free plan with a hard 25 content type
limit. Until it is made, those layouts render **headshot, name and role only**.

Do not work around it by writing the role and the bio into one Body field: it
renders as a single role line and will look wrong.

## What this section does *not* control

- **The band around it** — background colour, the space above and below, and how
  wide the content runs belong to the **Section** entry this one sits inside.
- **The heading's faces, the gradient, type sizes, avatar shape and shadows,
  card corners and every gap.** All design, all SCSS, all identical everywhere
  this section is used.
- **Pagination dots and the prev/next arrows.** Generated from the member count
  and the layout. There is no dot count and no "show arrows" switch.
- **Read more / Read less.** Where the design shows an expandable bio, expanding
  is behaviour, not content. Every card starts collapsed — the expanded card in
  the Figma frame is there to show the state, not to set a default.
- **Mobile.** There is no separate mobile setting. Every layout has a drawn
  mobile arrangement and switches to it automatically.

## Adding one to a page

1. Open the **Page** entry and add a new **Section** to its section list.
2. On the Section, set the surface, spacing and width for the band.
3. In the Section's **Components** field, add a new **Trust / Team** entry.
4. Choose a **Layout**, write the **Heading** and **Heading Emphasis** as two
   halves of one line, then add your **Media Item** entries in order.
5. Publish the Media Items, the Trust / Team entry **and** the Section — an
   unpublished child does not appear on the live page.

## Applying the schema change

The content type is created by `contentful-migrations/36_trustTeam.js`:

```bash
npm run migrate -- 36
```

That migration also re-registers the section wrapper's **Components** field to
accept `textContent`, `textHeaderSubhead`, `mediaTiles`, `textDisclosure` and
`trustTeam`. Migration `31` must have run first — it creates the `mediaItem`
type this one links to. Run it in every environment before deploying:
Contentful's GraphQL API fails the whole page query if it is asked for a content
type or field the environment does not have.
