# Review Item

One customer review — a star score, the quote, who said it, and an optional
verified-buyer badge. It is a **building block, not a section**: you never add a
Review Item to a page on its own. You create them, then link them from a section
that displays reviews, currently **Trust / Reviews**.

Figma: the repeated `Review Card > Review Text Container` inside
`Trust / Reviews` (node 2293:7051).
Content type id: `reviewItem`.
Migration: `contentful-migrations/32_reviewItem.js`.

## What it looks like

```
        ★ ★ ★ ★ ★                      <- rating (5)

        “This is a great machine for anyone who is
        new to CPAP machines, like me. It works well
        and has really helped me with my sleep apnea.”
        ^ quote — the quote marks are drawn by the design,
          you do not type them

        Jim R.   ✓ Verified buyer
        ^ reviewerName    ^ reviewerStatus (icon + label)
```

The stars, the gold they are filled with, the serif of the quote, the quote
marks around it, the check icon, the card's shape and how many cards sit side by
side are all design. They are the same everywhere a review appears and there is
no field for any of them.

## Fields

- **rating** (Integer, Optional, defaults to `5`): How many stars the card
  shows. Valid values: a whole number from `1` to `5`. Figma only ever draws the
  five-star card, which is why the default is 5 — change it if the review is not
  five stars. Clear the field entirely and the card renders with no star row at
  all, which is right for a quote that never carried a score. Half stars are not
  supported.
- **quote** (Text, **Required**, max 400 characters): The review itself, in the
  customer's words.
  - **Do not type quotation marks around it.** The design draws the opening and
    closing marks. If you paste a review that already has them, delete them, or
    the card shows two sets. Nothing stops you saving it — this one is on you to
    check, and it is obvious in preview. (A validation used to block it, but it
    also blocked reviews that legitimately open on a quoted phrase, such as
    `"Game changer" is how my wife put it.`, so it was removed.)
  - Plain text only. There is no bold, no links, no lists and no line breaks in
    the card design, so anything like that will not render.
  - The 400-character cap keeps the cards a consistent height next to each
    other. Trim a long review rather than trying to squeeze it in.
- **reviewerName** (Symbol, **Required**, max 60 characters): Who left the
  review, exactly as it should appear on the card. House style, and what Figma
  shows, is a first name and a surname initial: `Jim R.`, `Tom B.`,
  `Delicioso G.`. This is also the entry's title in the Contentful entry list,
  so it is what you will search for later.
- **reviewerStatus** (Symbol, Optional, no default): The badge under the name.
  Valid values: `Verified Buyer`. Leave it empty for no badge.
  - `Verified Buyer` renders a check icon followed by "Verified buyer" beside
    the name.
  - It is deliberately **not** set by default. It is a factual claim that this
    person bought the product, so someone has to decide it is true for each
    review rather than it arriving pre-ticked.
  - There is only one badge because the design only has one. If you need
    another — "Sleep coach", say — that is a design change first: it needs its
    own icon before it can be added to this list.

## What this item does *not* control

Anything about the group of reviews: the section heading above them, the
background colour behind them, the spacing, how many show at once, the
pagination dots. All of that belongs to the **Trust / Reviews** section entry
that links to these items, and to the **Section** entry around it.

There is no field for the star colour, the fonts or the card shadow. Those come
from the design system and are the same wherever a review is shown.

## Adding reviews to a page

1. Create a **Review Item** entry for each review and publish it.
2. Open (or create) the **Trust / Reviews** entry and add your Review Items to
   its list of reviews, in the order you want them shown.
3. Place that **Trust / Reviews** entry in a **Section**'s Components field on
   the page, and set the surface, spacing and width on the Section.

Because Review Items are separate entries, the same review can be shown in more
than one place — edit it once and every section that links to it updates. The
flip side is the same: changing a review's wording changes it everywhere. If you
want a different edit of the same quote for one page, create a second Review
Item rather than editing the shared one.
