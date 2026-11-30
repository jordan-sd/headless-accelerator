# Promotion / CTA Banner

A rounded promotional band with one button. Use it to interrupt a page with a
single ask — call us, take the quiz, claim the offer.

It holds one call to action and nothing else. If you need copy with a button
*and* an image, use [Media / Content+Media](./media-content-media-usage.md); if
you need several links, that is a repeater section, not this one.

Figma: `Promotion / CTA Banner` (node 4239:3567).
Content type id: `promotionCtaBanner`.
Migration: `contentful-migrations/45_promotionCtaBanner.js`.

## What it looks like

```
Treatment: Simple

  ( Not sure if snoring could mean sleep apnea?   [ (phone) 1 (877) 445-1735 ] )
```

```
Treatment: Multi Text

  +--------------------------------------------------------------------------+
  |  Limited-time sleep savings                                              |
  |  15% OFF site wide + $25 credit               [ Sign Up and Save ]       |
  |  *Exclusions apply                                                       |
  +--------------------------------------------------------------------------+
```

On mobile both treatments stack: the copy sits above the button and the button
goes full width. Simple's copy is centred on mobile and left-aligned at desktop;
Simple's panel is a full pill at desktop and a 12px-rounded box on mobile. None
of that is editable.

## Fields

| Field | Type | Required | Notes |
|---|---|---|---|
| Treatment | Short text | **Yes** | `Simple` or `Multi Text`. Defaults to `Simple`. |
| Message | Short text | **Yes** | Max 200 characters. The banner copy, and the entry's display title. |
| Highlight | Short text | No | Max 60 characters. The large offer line. **Multi Text only.** |
| Footnote | Short text | No | Max 120 characters. Small print. **Multi Text only.** |
| CTA Label | Short text | **Yes** | Max 40 characters. The button text. |
| CTA URL | Short text | **Yes** | Where the button goes. |

### Treatment

The one choice that changes the layout. Both treatments read the same **Message**
and the same two CTA fields, so switching between them never loses copy.

- `Simple` — one line of copy and a button, side by side on a fully rounded
  purple pill. The Figma default. Use it for a phone number or a single next step.
- `Multi Text` — the Message becomes a small bold title, with the **Highlight**
  line large underneath it and the **Footnote** below that, on a darker rounded
  panel. Use it for an offer that needs a headline number and small print.

### Message

Required, and used by both treatments — but drawn differently in each:

| Treatment | How Message renders |
|---|---|
| `Simple` | The whole of the banner's copy, in regular weight. |
| `Multi Text` | The small bold title *above* the Highlight line. |

> Simple: `Not sure if snoring could mean sleep apnea?`
> Multi Text: `Limited-time sleep savings`

Keep it to one sentence. It is a banner, not a paragraph — long copy pushes the
button off the line at desktop and makes the band very tall on mobile. Plain text
only: no formatting, and no links other than the button.

This is also the entry's name in Contentful, so make it recognisable in a list.

### Highlight

**Multi Text only** — the `Simple` treatment ignores it entirely.

The large line the banner exists for: `15% OFF site wide + $25 credit`. It is set
very large and filled with the brand gradient, so keep it to a few words. Leave
it empty and Multi Text renders as just the title and footnote, which looks
under-filled; if you have nothing to put here, use `Simple` instead.

### Footnote

**Multi Text only** — ignored by `Simple`.

One short line of small print under the Highlight: `*Exclusions apply`. Optional;
leave it empty and the copy block closes up.

### CTA Label and CTA URL

The button. **Both are required.** A label with no URL is not a link, and a URL
with no label has no name a screen reader can announce, so Contentful will not let
you publish one without the other.

URLs must start with `/` for an internal path (`/sleep-quiz`), `https://` for an
external site, or `mailto:` / `tel:`.

The button is always a link, always the medium size, and its colour follows the
treatment — orange on `Simple`, white on `Multi Text`. There are no size, colour
or width fields. It sits beside the copy at desktop and goes full width on mobile.

**Phone numbers.** Give a `tel:` URL a label that is the number itself
(`1 (877) 445-1735`) — on `Simple`, a `tel:` URL is also what draws the phone icon
before the label. Any other kind of URL gets no icon, so `Take the quiz` will not
appear next to a phone symbol.

## What this section does *not* control

**The band around the banner** — background colour, top and bottom spacing,
content width — belongs to the **Section** entry this one sits inside. Figma draws
the band white with 40px above and below, so set **Surface: White** and
**Spacing: Small** on the Section.

**Set Width: Full Bleed on the Section.** The banner sets its own maximum width
(wider than the standard content column on `Simple`, exactly the content column on
`Multi Text`) and centres itself, keeping the 16px side gutter on mobile.
`Contained` would squeeze the `Simple` pill narrower than the design.

**The banner's own purple fill is not the Section's Surface** and is not editable.
The Section paints the full-width band *behind* the banner; the banner's rounded
panel is painted by the treatment. Do not set the Section to `Dark` or `Brand
Tint` to "match" it — that puts a dark band behind a dark panel.

There are also no fields for fonts, colours, the Highlight gradient, corner radii,
the button's icon, padding, gaps, or the mobile stacking. Those come from the
design system and are the same everywhere this section is used.

The banner has no hover or pressed state of its own — only the button does, and
that is published by the design system.

## Adding one to a page

1. Open the **Page** entry and add a new **Section** to its section list.
2. On the Section, set **Surface: White**, **Spacing: Small** and
   **Width: Full Bleed**.
3. In the Section's **Components** field, add a new
   **Promotion / CTA Banner** entry.
4. Choose the **Treatment**, write the **Message**, and fill in **CTA Label** and
   **CTA URL** (both are needed).
5. For `Multi Text`, add the **Highlight** line and, if the offer needs it, the
   **Footnote**.
6. Publish the Promotion / CTA Banner entry *and* the Section — an unpublished
   child does not appear on the live page.

## Applying the schema change

The content type is created by `contentful-migrations/45_promotionCtaBanner.js`:

```bash
npm run migrate -- 45
```

That migration also re-registers the section wrapper's **Components** field to
accept `textContent`, `textHeaderSubhead`, `mediaTiles`, `textDisclosure`,
`trustTeam`, `mediaMulticolumn`, `mediaContentMedia`, `mediaVideo`, `textList`,
`textComparison` and `promotionCtaBanner`. Because the list is rebuilt whole, run
the earlier section migrations first — and run it in every environment before
deploying, since Contentful's GraphQL API fails the whole page query if it is
asked for a content type or field the environment does not have.
