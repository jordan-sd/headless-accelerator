# Text / Disclosure

A set of items where only one is open at a time. Use it for an FAQ, or for a
short set of labelled panels — symptoms / risks / treatment — where the reader
picks one thing to read rather than scrolling through all of it.

One content type covers both designs. The **Presentation** field decides whether
you get the stacked accordion or the tab set.

Figma: `Text / Accordion` (node 3343:4623) and `Text / Tabs` (node 2468:11557).
Content type id: `textDisclosure`.
Migration: `contentful-migrations/35_textDisclosure.js`.

## What it looks like

**Presentation: Accordion.** A centred heading, then the items stacked down the
page with a thin rule between each one. The open item's answer appears directly
under its own question. Same on desktop and mobile.

```
                              FAQ
                              ^ Title (optional)
      ────────────────────────────────────────────────
      How does the Home Sleep Test process work?    ^
        You are sent a WatchPAT One, you wear it for
        one night, and your results are read by a
        board-certified sleep physician.
      ────────────────────────────────────────────────
      What are the WatchPAT One product details?    v
      ────────────────────────────────────────────────
      Will the sleep study cause sleep problems?    v
      ────────────────────────────────────────────────
```

**Presentation: Tabs.** On desktop the labels sit in a row across the top with a
bar under the selected one, and the body of the selected item fills one shared
panel below. There is no heading in the Figma design.

```
        Symptoms        Risks        Treatment
        ━━━━━━━━━━━━━━━━────────────────────────────────

        Loud snoring, gasping in the night, and waking
        up tired no matter how long you were in bed.
```

On mobile the tab row cannot fit, so the same items become filled cards stacked
down the page and behave like an accordion again. That switch happens at 1080px
and is automatic — there is nothing to set.

## Fields

| Field | Type | Required | Default |
|---|---|---|---|
| Presentation | Short text (dropdown) | **Yes** | `Accordion` |
| Title | Short text | No | — |
| Items | References, many (`Disclosure Item`) | **Yes** | — |

### presentation

Symbol, **required**, defaults to `Accordion`. Valid values: `Accordion`, `Tabs`.

- **`Accordion`** — items stacked with a rule between each, on a soft brand
  tint. The body opens inline under its own line, on every screen size. Best for
  long labels: full FAQ questions wrap fine here.
- **`Tabs`** — labels in a row across the top on desktop, with one shared panel
  below; stacked filled cards on mobile. Best for **short labels**, ideally one
  or two words. A full sentence in a tab row will not fit.

It is required because both values are real, drawn layouts and there is no
sensible third state. New entries arrive set to `Accordion`; change it if you
want tabs.

Switching an existing entry between the two is safe — the content is the same
either way. Re-read your labels afterwards, though: questions written for an
accordion read badly as tabs.

### title

Symbol, optional. A short heading rendered centred above the set, e.g. `FAQ`.

Leave it empty for a tab set — the Figma tab design has no heading. Fill it in
for an accordion, where the design does.

This is also the entry's name in the Contentful entry list. An entry with no
title shows as *Untitled* there, so if you leave it blank on a tab set, expect
to identify the entry by the Section it sits inside.

### items

Array of references to **Disclosure Item** entries. **Required**, between **2 and
8** items.

- Only `disclosureItem` entries can be added. Create them from inside this
  field — they are not sections and cannot be placed on a page on their own.
- **The order of this list is the order on the page.** Drag to reorder.
- **The first item is the one that starts open.** There is no "open by default"
  checkbox on the items; move the item you want open to the top.
- Two is the minimum because one tab is not a tab set, and a one-item accordion
  is a paragraph with a control in front of it — use **Text / Content** for that.
- Eight is the maximum because the desktop tab row is a single line with no
  overflow behaviour in the design. The cap applies to accordions too, so that
  switching Presentation later cannot break the layout.

Each Disclosure Item has a **Title** (the always-visible line) and a **Body**
(rich text, revealed when it opens — bold, italic, lists and links only). See
[Disclosure Item](./disclosure-item-usage.md) for how to write them, and keep
every item in one set in the same register: all questions, or all short labels.

## What this section does *not* control

- **The band around it** — background colour, the space above and below, and how
  wide the content runs belong to the **Section** entry this one sits inside.
- **Chevrons, rules, the tab bar and its indicator, the mobile card fill and
  radius, colours and type sizes.** All design, all set in SCSS, all the same
  everywhere this section is used.
- **Which item is open, beyond ordering.** One item is open at a time, always.
  There is no "start with everything closed" and no "let two be open at once" —
  neither is drawn in Figma.
- **Mobile.** There is no separate mobile setting. Type steps and the tabs →
  cards switch are automatic.

## Adding one to a page

1. Open the **Page** entry and add a new **Section** to its section list.
2. On the Section, set the surface, spacing and width for the band.
3. In the Section's **Components** field, add a new **Text / Disclosure** entry.
4. Choose **Presentation**, add a **Title** if the design calls for one, then
   add your **Disclosure Item** entries in order.
5. Publish the Disclosure Items, the Text / Disclosure entry **and** the Section
   — an unpublished child does not appear on the live page.

## Applying the schema change

The content type is created by `contentful-migrations/35_textDisclosure.js`:

```bash
npm run migrate -- 35
```

That migration also re-registers the section wrapper's **Components** field to
accept `textContent`, `textHeaderSubhead`, `mediaTiles` and `textDisclosure`.
Migration `33` must have run first — it creates the `disclosureItem` type this
one links to. Run it in every environment before deploying: Contentful's GraphQL
API fails the whole page query if it is asked for a content type or field the
environment does not have.
