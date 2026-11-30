# Text / Header+Subhead

A centred section heading over a single supporting line. Use it to open a page
or to introduce a run of sections below it. If you need paragraphs, lists or
links under the heading, use **Text / Content** instead — this section is
deliberately a heading and one line of support, nothing more.

Figma: `Text / Header+Subhead` (node 2465:11413).
Content type id: `textHeaderSubhead`.
Migration: `contentful-migrations/30_textHeaderSubhead.js`.

## What it looks like

The heading is one sentence rendered in two faces. The **Heading** words come
first in the sans-serif face in the brand ink colour; the **Heading Emphasis**
words continue the same sentence in the serif face, filled with the brand
gradient. The **Subhead** sits below, centred, in plain body text.

```
                  Real patients, real results
                  ^^^^^^^^^^^^^^ ^^^^^^^^^^^^
                  Heading        Heading Emphasis
                                 (serif, gradient)

        Thousands of people have used our sleep programme
                       to get their nights back.
                       ^ Subhead
```

Everything is centred. It is a single `<h2>` for assistive technology, so a
screen reader announces the two runs as one heading, not two.

## Fields

- **heading** (Symbol, **Required**): The opening words of the heading. Renders
  in the sans-serif face in the brand ink colour. This is also the entry's
  display title in the Contentful entry list, so make it recognisable.
- **headingEmphasis** (Symbol, Optional): The closing words of the same
  sentence, rendered in the serif face with the brand gradient. Leave it empty
  for a plain single-face heading. Write it as a continuation, not a repeat —
  `heading` = "Real patients," and `headingEmphasis` = "real results", with the
  comma and the leading capitalisation you want. The space between the two runs
  is added for you.
- **subhead** (Text, **Required**, max 300 characters): The supporting line
  below the heading. Plain text only — no links, no bold, no lists. It may wrap
  onto two or three lines; if you are writing more than that, this is the wrong
  section.
- **size** (Symbol, Optional, defaults to `Large`): Which of the two Figma
  frames to render. Valid values: `Large`, `Small`.
  - `Large` — the biggest heading step. For the first heading on a page.
  - `Small` — a smaller heading step. For a heading that introduces a group of
    sections part way down a page, where `Large` would compete with the hero.

  Both sizes step down automatically on mobile. There is no separate mobile
  setting.

## What this section does *not* control

The band around the section — its background colour, its top and bottom spacing
and how wide the content runs — belongs to the **Section** entry that this one
is placed inside, not to these fields. Change the look of the band there.

There is also no field for the fonts, the colours or the gradient. Those come
from the design system and are the same everywhere this section is used. If a
page needs a different colour treatment, that is a design change, not a content
change.

One thing worth knowing: on the **Dark** surface the heading and subhead switch
from the brand indigo to the warm accent the footer uses, because the brand
indigo *is* the dark band's background and would be invisible on it. The serif
gradient run is unchanged, and it is the least legible part of the section on
that surface — Figma only draws this section on its light band, so check it with
a designer before shipping a dark one.

## Adding one to a page

1. Open the **Page** entry and add a new **Section** to its section list.
2. On the Section, set the surface, spacing and width you want for the band.
3. In the Section's **Components** field, add a new **Text / Header+Subhead**
   entry and fill in the fields above.
4. Publish the Text / Header+Subhead entry *and* the Section — an unpublished
   child does not appear on the live page.

## Applying the schema change

The content type is created by
`contentful-migrations/30_textHeaderSubhead.js`:

```bash
npm run migrate -- 30
```

That migration also re-registers the section wrapper's **Components** field to
accept `textContent` and `textHeaderSubhead`. Run it in every environment before
deploying, and run migration `29` first if the environment has not seen it —
Contentful's GraphQL API fails the whole page query if it is asked for a content
type or field the environment does not have.
