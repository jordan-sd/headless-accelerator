# Media Item

A small, reusable item that other sections repeat: a step in a numbered list, a
person on the team, a tile with an icon. It is **not a page section**. You never
add a Media Item to a Page — you add it to the item list of a section that asks
for one.

Content type id: `mediaItem`.
Migration: `contentful-migrations/31_mediaItem.js`.

## Where it is used

| Section | Figma | What each item is |
|---|---|---|
| **Media / Multicolumn** (Number variant) | `2215:4089` | A numbered step: image, step title, step description |
| **Trust / Team** (Horizontal Scroll variant) | `2297:986` | A profile card: headshot, name, role |
| **Media / Tiles** (Image Left variant) | `3312:1912` | An icon beside a short line of text, optionally clickable |

One content type serves all three. The same five fields mean different things
depending on which section is holding the item, and the section decides how they
are drawn — see [What it looks like](#what-it-looks-like).

Why one type and not three: the Contentful space is on the free plan with a hard
limit of 25 content types. Giving every section its own item type would spend the
whole budget on near-identical shapes. If you find yourself wanting a sixth field
"just for one section", that is a budget conversation, not a quick change.

## What it looks like

**In Media / Multicolumn** the items run across the page as numbered steps. The
number badge is drawn by the section from the item's position in the list.

```
   ( 1 )            ( 2 )            ( 3 )
   [image]          [image]          [image]
   Describe your    Meet your        Start your
   sleep issue      specialist       plan
   ^ title          ^ title          ^ title
   Once you         A board-         Your plan
   schedule your    certified ...    arrives ...
   ^ body           ^ body           ^ body
```

**In Trust / Team** the same fields become a profile card in a row that scrolls
sideways on smaller screens.

```
   [ headshot ]      [ headshot ]
   Tamra Y.          Jordan P.
   ^ title           ^ title
   Reg. Polysomno-   Sleep Coach
   graphic Tech.     ^ body
   ^ body
```

**In Media / Tiles** the icon sits to the left of the text, and the whole tile is
clickable when a link is filled in.

```
   [icon]  Free shipping on every order
           ^ title
   [icon]  Talk to a specialist in 24 hours          -> /consult
           ^ title                                      ^ linkUrl
```

## Fields

- **title** (Symbol, **Required**, max 120 characters): The step title, the
  person's name, or the tile's line of text. Every section shows it, so an item
  without one is broken. This is also the entry's display title in Contentful, so
  write something you will recognise in a list of forty of them — "Step 2 —
  Describe your sleep issue" is not needed, but "Untitled" helps nobody.
- **body** (Text, Optional, max 400 characters): The supporting text under the
  title. In Multicolumn it is the step description, a sentence or two. In Team it
  is the person's role, one line — "Reg. Polysomnographic Technologist". Plain
  text only: no bold, no links, no lists. Leave it empty for Tiles items, which
  are usually a single line.
- **image** (Asset, Optional, images only): The step illustration, the headshot,
  or the tile icon — whichever the holding section expects. Write the alt text in
  the **asset's own Description field**; that is what screen readers read. Only
  image files are accepted (JPG, PNG, SVG, WebP).
- **linkLabel** (Symbol, Optional, max 60 characters): The words for the link, if
  the item is clickable. A label with no **Link URL** does not render.
- **linkUrl** (Symbol, Optional): Where the item goes when clicked. Must start
  with `/` for a page on this site, `https://` for an external site, or
  `mailto:` / `tel:`. Team profile cards are not clickable; Tiles and Multicolumn
  items are.

## The step number is not a field — on purpose

Media / Multicolumn's numbered variant shows a "1", "2", "3" badge on each step.
**There is no number field, and there will not be one.** The number comes from
where the item sits in the section's list: first item is 1, second is 2, and so
on.

That means:

- **To renumber the steps, drag them into a new order.** The badges follow
  immediately.
- You cannot get 1, 2, 2 or a step that says 4 with nothing before it — the two
  most common ways a hand-typed number goes wrong.
- Deleting the middle step closes the gap by itself.

If you need a step that starts at something other than 1, that is a design
change; talk to a designer rather than looking for a field.

## What this item does *not* control

There are no fields for the badge shape, the image crop or radius, the card
width, the horizontal scroll on Team, or the icon size on Tiles. All of that is
decided by the section holding the item, from the design system. The same Media
Item dropped into Tiles instead of Multicolumn simply renders as a tile.

Colours, fonts and spacing are likewise not fields here. The band around the
whole section — its background, spacing and width — belongs to the **Section**
entry further up, not to the item.

## Adding one

1. Open the section that holds the items — **Media / Multicolumn**,
   **Trust / Team** or **Media / Tiles**.
2. In its items field, choose **Add content** and create a new **Media Item**, or
   link an existing one.
3. Fill in **title**, then whichever of **body**, **image** and the two link
   fields that section uses.
4. Drag the items into the order you want. For a numbered Multicolumn, that order
   *is* the numbering.
5. Publish the Media Item **and** the section that holds it. An unpublished item
   does not appear on the live page.

Because Media Items are ordinary entries, the same one can be linked from more
than one section — useful for a team member who appears on two pages. Editing it
changes both, which is usually what you want and occasionally is not; check the
entry's **Links** tab before you change a shared one.

## Applying the schema change

The content type is created by `contentful-migrations/31_mediaItem.js`:

```bash
npm run migrate -- 31
```

Run it in every environment before deploying the sections that use it.
Contentful's GraphQL API fails the whole page query if it is asked for a content
type or field the environment does not have, so the item type must exist before
any section that links to it.

Note that this migration does **not** touch the section wrapper's **Components**
field. Media Item is not a page section, so it is intentionally not on that list
— editors add it inside a section, never straight onto a page.
