# Media / Content+Media

One block of copy beside one image, with an optional button. Use it for the
workhorse "here is a thing, here is what it does" row — a product explainer, a
philosophy statement, a list of what is included.

If you need copy with no image, use [Text / Content](./text-content-usage.md).
If you need several images with their own text, that is a repeater section
(Media / Multicolumn or Media / Tiles) — this section holds exactly one image.

Figma: `Media / Content+Media` (node 2316:4904).
Content type id: `mediaContentMedia`.
Migration: `contentful-migrations/39_mediaContentMedia.js`.

## What it looks like

```
Media Position: Media Right, Copy Treatment: Plain, Block Style: Standard

  More than just a test—this is             .-------------------.
  the first step to better sleep            |                   |
                    ^^^^^^^^^^^^            |       Image       |
  Your one-time purchase includes:          |                   |
    * At-home sleep test                    |                   |
    * Board-certified review                '-------------------'
    * Treatment plan

  [ Get Started ]
```

```
Media Position: Media Left, Copy Treatment: Stylized Card, Block Style: Standard

  .-------------------.    +---------------------------+
  |                   |    |  Home Sleep Study         |
  |      Image        |    |  ====                     |
  |                   |    |  (v) Comfortable          |
  |                   |    |      Sleep in your own bed|
  '-------------------'    |  (v) Convenient           |
                           |      No lab visit needed  |
                           +---------------------------+
```

On mobile everything stacks and the image moves **between the heading and the
copy** (above the card, in the Stylized Card treatment). **Media Position has no
effect on mobile.**

## Fields

| Field | Type | Required | Notes |
|---|---|---|---|
| Eyebrow | Short text | No | Max 60 characters. Small serif label above the heading. |
| Heading | Short text | **Yes** | The heading, and the entry's display title. |
| Heading Emphasis | Short text | No | The closing words of the same sentence, in serif with the brand gradient. |
| Body | Rich text | **Yes** | The copy. Restrictions below. |
| Image | Asset (images only) | **Yes** | The single piece of media. |
| Media Position | Short text | No | `Media Left` or `Media Right`. Defaults to `Media Right`. |
| Copy Treatment | Short text | No | `Plain` or `Stylized Card`. Defaults to `Plain`. |
| Block Style | Short text | No | `Standard` or `Feature`. Defaults to `Standard`. |
| CTA Label | Short text | No | Max 60 characters. The button text. |
| CTA URL | Short text | No | Where the button goes. |

### Eyebrow, Heading and Heading Emphasis

**Heading** and **Heading Emphasis** are one sentence in two faces: the heading
words in the sans-serif face in brand ink, then the emphasis words continuing the
same sentence in the serif face filled with the brand gradient.

> Heading: `More than just a test—this is the first step to`
> Heading Emphasis: `better sleep`

Write the emphasis as a continuation, not a repeat. Leave it empty and the
heading renders in one face, which is fine.

**Eyebrow** is a separate short label *above* the heading — `Our Philosophy` in
Figma — in the serif face with the same gradient. It is not part of the heading
sentence. Leave it empty and the heading moves up.

With **Copy Treatment: Stylized Card**, the heading becomes the card title and
sits above the gradient rule.

### Body

Rich text, deliberately restricted to what this section styles.

**Allowed** — bold, italic, underline; paragraphs; bulleted and numbered lists;
links.

**Not allowed** — any heading level (the section already has a heading field, and
a second one inside the card competes with the card title), horizontal rules (the
rule under the card title is drawn automatically), quotes, tables, images and
embedded entries. If you need those, the content belongs in a different section.

**Lists carry the section's two list styles.** The marker follows the Copy
Treatment — a small orange dot in `Plain`, a check icon in `Stylized Card` — and
there is nothing to set. In a `Stylized Card`, **bold the first few words of a
list item** and they render as that item's title with the rest as its
description:

> - **Comfortable** Sleep in your own bed, in your own time.
> - **Convenient** No lab visit, no waiting room.

Without the bold run the item renders as one line, which is also fine.

### Image

Required, images only. It is cropped to fill its frame and rounded, so keep
anything important away from the edges. The shape of the frame follows **Block
Style**, not Media Position: roughly square with `Standard`, upright (taller than
wide) with `Feature`. The exact sizes are set by the design and are not editable.

Write the alt text in the **asset's own Description field**; that is what screen
readers read.

### Media Position

Which side the image sits on at desktop width.

- `Media Right` — copy left, image right. The Figma default.
- `Media Left` — image left, copy right. Use it to alternate with the section
  above or below.

**This field only moves the image.** It does not change the heading size or the
shape of the image — that is **Block Style**, below. Figma draws its Media Left
frame with the larger heading and the upright image, but here the two are
separate choices, so alternating sides down a page does not resize every other
row. If you want the Figma "Media Left" look exactly, set Media Position to
`Media Left` *and* Block Style to `Feature`.

No effect below the desktop breakpoint: the image always sits between the heading
and the copy on mobile.

### Copy Treatment

How the copy column is presented. This is a **separate axis from Media
Position** — all four combinations work.

- `Plain` — the copy sits directly on the section background. Bulleted lists get
  dot markers.
- `Stylized Card` — the copy sits in a tinted rounded panel with a soft shadow, a
  short gradient rule under the heading, and check icons on bulleted lists. Use it
  when the copy is a feature list you want read as a unit, like a product summary.

Figma draws `Stylized Card` with the image on the left, but you are not locked to
that; pick the position you need.

### Block Style

How prominent the block is. A **third separate axis** — it works with either
media position and either copy treatment.

- `Standard` — the usual size: the normal heading, a roughly square image, and
  the standard gap between the copy and the image. **The default**, and what
  every existing entry already looks like, so nothing on your pages changes when
  this field appears.
- `Feature` — a noticeably larger heading and an upright, taller-than-wide image,
  with more air between the two columns. Use it for the one row on a page you
  want read first.

```
Block Style: Feature

  Our Philosophy                    .-------------.
                                    |             |
  A bigger heading                  |             |
  than Standard                     |    Image    |
                                    |  (upright)  |
  Body copy, same as ever.          |             |
                                    |             |
  [ Get Started ]                   '-------------'
```

**`Feature` does not make the block wider.** In Figma the feature treatment is
drawn in a 1040px well rather than the usual 960px, but the width of a band is
owned by the **Section** entry this one sits inside, and a section cannot widen
the well it is placed in. Left alone, a `Feature` block renders at the Section's
normal `Contained` width with the larger heading and upright image. If you want
the wider well, change the **Width** on the parent Section — there is no field
here that can do it.

### CTA Label and CTA URL

The button under the copy. **Both are needed** — a label with no URL, or a URL
with no label, renders nothing.

URLs must start with `/` for an internal path (`/sleep-study`), `https://` for an
external site, or `mailto:` / `tel:`. There is one button style in this section:
no size, colour or width options, and it goes full width on mobile.

## What this section does *not* control

The band around the section — background colour, top and bottom spacing, content
width — belongs to the **Section** entry this one sits inside. Figma draws the
`Media Right` frame on the cream surface and the other two on white; set that on
the Section, not here.

**Width in particular:** `Block Style: Feature` makes the heading and image
bigger but cannot widen the band. Set the Section's **Width** if a `Feature`
block needs more room than the standard `Contained` well.

There are no fields for fonts, colours, the heading or eyebrow gradient, the card
tint, corner radii, shadows, the list marker, the image size, or the mobile
layout. Those come from the design system and are the same everywhere this
section is used.

## Adding one to a page

1. Open the **Page** entry and add a new **Section** to its section list.
2. On the Section, set the surface, spacing and width you want for the band.
3. In the Section's **Components** field, add a new **Media / Content+Media**
   entry.
4. Fill in the heading, write the body, pick the image, then choose the media
   position, copy treatment and block style.
5. Add a CTA Label *and* CTA URL if the section needs a button.
6. Publish the Media / Content+Media entry *and* the Section — an unpublished
   child does not appear on the live page.

## Applying the schema change

The content type is created by `contentful-migrations/39_mediaContentMedia.js`:

```bash
npm run migrate -- 39
```

That migration also re-registers the section wrapper's **Components** field to
accept `textContent`, `textHeaderSubhead`, `mediaTiles`, `textDisclosure`,
`trustTeam`, `mediaMulticolumn` and `mediaContentMedia`. Because the
list is rebuilt whole, run the earlier section migrations first — and run it in
every environment before deploying, since Contentful's GraphQL API fails the
whole page query if it is asked for a content type or field the environment does
not have.
