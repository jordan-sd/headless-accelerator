# Navigation / Page Nav

An in-page navigation bar: a short row of links that jump to headings further
down the **same** page, with one link able to show as the reader's current
section. One content type covers both drawn bars — a heading over chips on the
brand gradient band, and a slim full-width bar of pills.

Figma: `Navigation / Page Nav` (node `4697:3375`).
Content type id: `navigationPageNav`.
Migration: `contentful-migrations/46_navigationPageNav.js`.

Use it to move a reader around one long page. For links to **other** pages, use
the site header menu (`navigationMenu`) or a CTA — see
[Same-page links only](#same-page-links-only).

## Reaching the two Figma variants

| Figma frame | Presentation |
|---|---|
| Page Nav - Banner (desktop / mobile) | `Banner` |
| Page Nav - Pills (desktop / mobile) | `Pills` |

Both read the **same** Links content, so you can switch between them without
re-entering anything.

There is no mobile setting. Each presentation is drawn at 1440 and at 390/393 in
Figma and the styles switch at 1080px on their own: the banner's padding and gaps
tighten, the pills bar gains an inline pad and loses a little height.

## What it looks like

```
Banner
   +--------------------------------------------------------------+
   |                Sleep Health & Education                      |   gradient band
   |   ( Sleep Apnea )  Insomnia   CPAP   How Sleep Works  ...    |   chips, one filled
   +--------------------------------------------------------------+

Pills
   +--------------------------------------------------------------+
   |   [Overview]  [Treatment Options]  [Your Team]  [FAQ]        |   full-width bar
   +--------------------------------------------------------------+   1px bottom border
```

On **Banner** the current link is a solid white chip and the rest are plain text
on the gradient. On **Pills** every link is a white pill button and the current
one is orange. In both, "current" is the same state and comes from the same key
in Links.

## Fields

| Field | Type | Required | Default |
|---|---|---|---|
| Internal Name | Short text | **Yes** | — |
| Presentation | Short text (dropdown) | **Yes** | `Banner` |
| Heading | Short text | No | — |
| Accessible Label | Short text | **Yes** | `On this page` |
| Links | JSON object | **Yes** | — |

### title — "Internal Name"

Symbol, **required**, max 120 characters. Not shown on the page. It is the entry
name in the Contentful entry list and in the Section's reference picker, so make
it recognisable: `Sleep apnea hub — page nav, 6 links`.

### presentation — "Presentation"

Symbol, **required**, defaults to `Banner`. Valid values: `Banner`, `Pills`.

- **`Banner`** — a centred heading over a row of chips on the brand gradient
  band. Made for the top of a hub page, where the nav is the page's introduction.
- **`Pills`** — a slim, full-width, translucent bar of white pill buttons with a
  1px bottom border and no heading. Made for jumping between the sections of one
  long article or product page.

Required because both are real, drawn treatments and there is no undrawn
fallback. New entries arrive as `Banner`.

There is no colour, size, radius or alignment picker. Which link is current is
yours to choose; what "current" looks like is fixed in SCSS.

### heading — "Heading"

Symbol, optional, max 80 characters. **Banner only.** One centred line above the
chips, e.g. `Sleep Health & Education`. The Pills bar has no heading in either
Figma frame and ignores this field.

The heading renders **above** the navigation landmark, not inside it, so it never
competes with Accessible Label.

### navLabel — "Accessible Label"

Symbol, **required**, max 60 characters, defaults to `On this page`. **Not
visible on the page.**

This is the name of the navigation landmark. A page usually carries three
navigations — the site header, the footer and this one — and screen reader users
jump between them from a list of landmarks that reads back those names. Three
entries all called "navigation" is three guesses.

- Good: `On this page`, `Sleep health topics`, `Jump to a section`.
- Do not include the word "navigation" or "menu": the landmark type is already
  announced, so "Navigation menu" is read as "Navigation menu navigation".
- Keep it different from the header and footer menu names.

It is required *and* has a default, which is the only combination that guarantees
the landmark is never anonymous. You can change the wording; you cannot empty it.

### links — "Links"

JSON object, **required**. This is the navigation itself.

It is a JSON field rather than a list of linked entries because a link here is
two short strings and the space is at its content type limit — a `pageNavLink`
type would spend one of the last slots on a label and an anchor. The consequence
for you: **there is no validation, no picker and no preview.** A missing bracket,
a misspelled key or a wrong anchor is a broken link that only shows up on the
page. Copy the example below and edit it rather than typing a new document.

#### Shape

An array of link objects, in the order they read left to right:

```json
[
  { "label": "Overview", "anchor": "overview", "current": true },
  { "label": "Treatment Options", "anchor": "treatment-options" }
]
```

| Key | Required | What it does |
|---|---|---|
| `label` | Yes | The visible chip or pill text. Plain text — no formatting, no links inside. One or two words: the row is a single line at every width. |
| `anchor` | Yes | The `id` of the heading on **this page** to jump to, written **without** the `#`. Becomes `href="#anchor"`. A leading `#` is trimmed for you; a full URL is rejected and the link is dropped. |
| `current` | No (default `false`) | Marks the reader's current section — the white chip on Banner, the orange pill on Pills. Set it on **at most one** link; if more than one has it, only the first counts. |

The renderer also accepts `{ "links": [ ... ] }` if you wrap the array in an
object, because that is an easy habit — but the plain array above is the shape to
copy.

#### How many links

| | Links drawn in Figma |
|---|---|
| Banner (desktop) | 6 |
| Banner (mobile) | 6, clipped |
| Pills (desktop) | 6 |
| Pills (mobile) | 5 |

Use **2 to 8**. One link is not a navigation. Past eight the row is wider than
every viewport in the Figma file and stops being glanceable — that page wants
fewer, broader sections. Contentful cannot enforce this on a JSON field, so the
renderer caps at eight and drops the rest.

You list the links **once**. There is no separate mobile list: the Pills mobile
frame happens to be drawn with five links instead of six, and that is the
designer choosing different sample content, not a rule the section follows.

#### Worked example — copy this

Six links, the first marked as current. Paste it into the JSON editor and edit
the strings.

```json
[
  { "label": "Overview",          "anchor": "overview", "current": true },
  { "label": "Treatment Options", "anchor": "treatment-options" },
  { "label": "Your Team",         "anchor": "your-team" },
  { "label": "Education",         "anchor": "education" },
  { "label": "CPAP Tips",         "anchor": "cpap-tips" },
  { "label": "FAQ",               "anchor": "faq" }
]
```

#### Making the anchors work

An anchor is only half of a link. The other half is an `id` on the thing you are
jumping to.

1. Decide the id for each target section: lower case, words joined by hyphens, no
   spaces, no `#` — `treatment-options`.
2. Put that id on the target section on the page.
3. Paste the same string into `anchor` here, without the `#`.
4. Load the page and click every link before publishing.

**Prerequisite, as of this migration:** the **Section** wrapper has no anchor id
field yet, so there is nothing for these links to land on until one is added —
see [Before this section works](#before-this-section-works). Write the links to
the ids you intend to use; they resolve as soon as the targets carry them.

If you rename a heading, its id does not follow. Renaming a target means editing
this JSON too — nothing warns you.

#### Common mistakes

- **`"anchor": "#overview"`.** Write it without the `#`. One leading `#` is
  trimmed for you, but the habit spreads to places that do not trim it.
- **`"anchor": "https://…/sleep-apnea"`.** Dropped. This section links within the
  current page only.
- **An anchor with no matching id on the page.** The link renders and does
  nothing. This is the most common breakage and the only fix is clicking them.
- **`current` on several links.** Only the first is honoured. "Everything is
  current" tells the reader nothing.
- **A trailing comma** after the last item. JSON rejects it and Contentful will
  not save the field.
- **Sentence-long labels.** They wrap the bar and clip on mobile. Two words.

## Same-page links only

Every link in this section is an in-page jump. That is deliberate and it is
enforced: an `anchor` containing `://`, a leading `/`, or a `mailto:` is dropped
rather than rendered.

- Links to other pages belong in the **site header menu** (`navigationMenu`),
  which is built for site navigation and appears on every page.
- A single prominent link to another page is a **Promotion / CTA Banner**.
- The Banner presentation *looks* like a row of topic links because the Figma
  sample content is topic names, but the section is drawn and modelled as in-page
  navigation.

## Accessibility

This section is navigation, so its markup is the point of it. What the renderer
guarantees, and what it means for you:

- **It is a real `<nav>` landmark with a name.** The name is your Accessible
  Label, output as `aria-label`. That is why the field is required.
- **Every link is a real `<a href="#anchor">`.** Never a button, never a clickable
  box. So they Tab in order, work with Enter, can be middle-clicked into a new
  tab, can be copied as a link, and put an entry in browser history.
- **The current link carries `aria-current="location"`,** not just a colour. Your
  `current: true` is what produces it. A white chip that says nothing to a screen
  reader is not an indicator, so do not use a label like `**Overview**` or
  `> Overview` to fake one.
- **It works with no JavaScript.** Plain anchors, plain ids. That is why `current`
  is something you set rather than something only a script can know.
- **Scroll highlighting is an enhancement.** Where the page adds it, the script
  moves the same `aria-current` as the reader scrolls, and it respects
  `prefers-reduced-motion` — no smooth scrolling and no animated indicator for
  readers who have asked for less motion. If the script never loads, your
  authored `current` stands and every link still works.
- **A sticky bar does not hide the heading you jumped to.** Where the Pills bar
  is made sticky, the targets carry `scroll-margin-top` so the heading lands
  below the bar, and the bar is a plain row of links in document order, so
  keyboard focus is never trapped inside it.
- **Focus is visible** on the gradient band and on the pills bar, from the app's
  global focus ring. Figma publishes no focus treatment for either.

Two things you can get wrong that no code can fix: an `anchor` that points at
nothing, and a `label` that does not describe where it goes ("Click here",
"More"). Both are read out to somebody.

## What this section does *not* control

- **The band around it** — background colour, the space above and below, and how
  wide the content runs belong to the **Section** entry this one sits inside. The
  Banner draws its own gradient; the Pills bar draws its own surface and border.
- **Whether the bar sticks to the top of the viewport.** Not an editorial choice,
  and not declared anywhere in the Figma file. If it sticks, it sticks for every
  entry, in SCSS.
- **Colour of anything** — the gradient band, the white chip, the orange current
  pill, the bar's translucent surface and bottom border. Design tokens.
- **Chip and pill geometry** — padding, height, the pill radius, the gaps between
  items.
- **Type sizes and faces**, including the heading stepping down at mobile.
- **How a too-long row behaves.** Layout decision in the partial. Your half of it
  is keeping to 2–8 short labels.
- **Icons.** None are drawn on a chip or a pill, and there is no icon field.
- **Hover, focus and pressed styling.** The pills inherit the published Button
  states; the Banner chips have none drawn beyond current / not current.

## Before this section works

An in-page nav needs targets. The `section` content type does not yet have a
field for an anchor id (its fields are Title, Surface, Vertical Spacing, Width,
Background Image and Components), so no Section currently renders an `id` for a
link to reach.

Until a one-field migration adds one, the links in this section render correctly,
are keyboard accessible and announce correctly, but land nowhere. Adding that
field is a change to the shared `section` wrapper, so it is a deliberate decision
and not something this section makes on its own. Flag it before an editor is
asked to fill this in.

## Adding one to a page

1. Agree how target sections get their ids — see
   [Before this section works](#before-this-section-works).
2. Open the **Page** entry and add a new **Section** near the top of its section
   list.
3. On the Section, set the surface, spacing and width for the band.
4. In the Section's **Components** field, add a new **Navigation / Page Nav**
   entry.
5. Write the **Internal Name**, choose the **Presentation**, and add the
   **Heading** if you chose `Banner`.
6. Set the **Accessible Label**, or leave the default `On this page` if it fits.
7. Paste the worked example into **Links** and edit the labels and anchors.
8. Publish the Navigation / Page Nav entry **and** the Section — an unpublished
   child does not appear on the live page.
9. On the live page, click every link and confirm each one lands on the right
   heading, not above or below it.

## Applying the schema change

The content type is created by
`contentful-migrations/46_navigationPageNav.js`:

```bash
npm run migrate -- 46
```

That migration also re-registers the section wrapper's **Components** field to
accept `textContent`, `textHeaderSubhead`, `mediaTiles`, `textDisclosure`,
`trustTeam`, `mediaMulticolumn`, `mediaContentMedia`, `mediaVideo`, `textList`,
`textComparison`, `promotionCtaBanner` and `navigationPageNav`. Run it in every
environment before deploying: Contentful's GraphQL API fails the whole page query
— while still returning HTTP 200 with a `null` `data` — if it is asked for a
content type or field the environment does not have, and the page then renders
with no sections at all.
