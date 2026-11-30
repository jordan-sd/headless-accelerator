# Media / Video

A video band: a centred two-line heading over a poster image and a player. One
content type covers three treatments — a single large video, a grid of four, and
a tall phone-shaped testimonial clip beside the copy.

Figma: `Media / Video` (node 2316:5772) and `Trust / Video` (node 2295:8958).
Content type id: `mediaVideo`.
Migration: `contentful-migrations/40_mediaVideo.js`.

Use it when the video *is* the point. If you want a video sitting next to
paragraphs of copy, that is **Media / Content+Media**. If you want words only,
that is **Text / Content** or **Text / Header+Subhead**.

## What it looks like

The heading is one sentence in two faces: the **Heading** words in the sans-serif
face in brand ink, then the **Heading Emphasis** words continuing the same
sentence in the serif face filled with the brand gradient.

```
Centered                          Gallery
       See how it works                  Real stories, real sleep
   from home in one night             ^^^^^^^^^^^^^^^^^^^^^^^^^^
   ( optional Subhead line )
                                    .----------. .----------.
   .------------------------.       |  video   | |  video   |
   |                 [badge]|       '----------' '----------'
   |          (>)           |       .----------. .----------.
   |                        |       |  video   | |  video   |
   '------------------------'       '----------' '----------'

Testimonial (desktop)
   What our patients say          .--------.
   in their own words             |        |
                                  | 9:16   |
   ( optional Subhead line )      | player |
                                  |        |
                                  '--------'
                                  [][][][]  thumbnail rail
```

On mobile everything stacks and centres, including Testimonial: heading, then
the player. There is nothing to set for that — the breakpoint is in the styles.

## Fields

- **presentation** (Symbol, **Required**, defaults to `Centered`): Which
  treatment to render. Valid values: `Centered`, `Gallery`, `Testimonial`.
  - `Centered` — one 16:9 poster under the heading with a large play badge in
    the middle, and an optional badge card in the top-right corner. No inline
    player controls until it plays.
  - `Gallery` — a grid of 2 to 4 videos, two across on desktop and stacked on
    mobile. Its videos come from **Gallery Videos**, not from the single-video
    fields.
  - `Testimonial` — one 9:16 portrait player beside the copy on desktop, below it
    on mobile, with a thumbnail rail under the player. This is the Trust / Video
    treatment.
- **eyebrow** (Symbol, Optional, max 60 characters): A short label above the
  heading, e.g. "How it works". **Figma hides this in all six frames**, so leave
  it empty unless you have a reason. Fill it in and the line appears with the
  correct spacing.
- **heading** (Symbol, **Required**): The opening words of the heading, in the
  sans-serif face. This is also the entry's display title in the Contentful entry
  list, so make it recognisable.
- **headingEmphasis** (Symbol, Optional): The closing words of the same sentence,
  in the serif face with the brand gradient. Write it as a continuation, not a
  repeat — `heading` = "See how it works", `headingEmphasis` = "from home in one
  night". Leave it empty for a plain single-face heading.
- **subhead** (Text, Optional, max 300 characters): A supporting line under the
  heading. Plain text only — no links, no bold, no lists. `Gallery` draws no
  subhead at either width and ignores this field.
- **posterImage** (Asset, Optional in Contentful, **required in practice for
  `Centered` and `Testimonial`**, images only): The still shown before playback.
  - `Centered` — upload 16:9, at least 1600x900.
  - `Testimonial` — upload 9:16, at least 680x1200.
  - `Gallery` — ignored. Its posters are the `posterUrl` values inside **Gallery
    Videos**.

  Write the alt text in the **asset's own Description field**. A `Centered` or
  `Testimonial` entry with no poster does not render — the section is skipped
  rather than shipping an empty grey player.
- **videoAsset** (Asset, Optional, video files only): Option 1 for the video — a
  file uploaded to this space, played in the browser's own video element. Use MP4
  (H.264); it plays everywhere.
- **embedUrl** (Symbol, Optional, `https://` only): Option 2 for the video — a
  YouTube, Vimeo or Wistia player URL. Use the **embed/player address**, not the
  page you watch it on:
  - YouTube: `https://www.youtube.com/embed/VIDEO_ID` (not `/watch?v=`)
  - Vimeo: `https://player.vimeo.com/video/VIDEO_ID`
- **videoTitle** (Symbol, Optional, max 120 characters): What the player is
  announced as by a screen reader — "How a home sleep study works". Falls back to
  the **heading** if empty. This is not the poster's alt text; that lives on the
  asset.
- **captionsFile** (Asset, Optional, `.vtt`): Captions for an uploaded
  **videoAsset**, as a WebVTT file. Not used with **embedUrl** — YouTube and
  Vimeo serve their own captions, so add a **transcript** instead.
- **transcript** (Text, Optional, max ~20,000 characters): The spoken content as
  text, shown in a "Read the transcript" panel under the video. Start each new
  speaker on a new line.
- **galleryVideos** (JSON Object, Optional, `Gallery` only): 2 to 4 videos, in
  reading order. See [Gallery Videos](#gallery-videos-json).
- **badgeImage** (Asset, Optional, images only, `Centered` only): The small card
  that sits over the top-right of the poster. Export the **whole lockup —
  artwork and words together —** as one transparent SVG or PNG. The words in it
  are not editable text; that is deliberate, because the design draws them as
  outlines at mobile size.

## Choosing a video source

**Fill in either `videoAsset` or `embedUrl`, never both.** If both are set the
uploaded file wins and the embed URL is ignored.

| | `videoAsset` (uploaded file) | `embedUrl` (YouTube / Vimeo) |
|---|---|---|
| Where it is served from | Contentful's CDN | The provider |
| Third-party cookies / trackers | None | Yes — check this against your consent banner |
| Captions | Upload a `.vtt` into **captionsFile** | Managed on the provider's side |
| Bandwidth quality switching | No — one file, one bitrate | Yes |
| Best for | Short clips, testimonials, silent loops | Long videos, anything already on your channel |

Only `https://` embed URLs are accepted. A `http://` or protocol-relative address
is rejected on save, and the renderer escapes and re-checks whatever it is given
before it reaches the page.

## Accessibility: captions or a transcript, always

**Every entry needs `captionsFile` or `transcript`.** Contentful cannot enforce
"one of these two", so the rule is enforced when the page is built: a video with
neither is treated as incomplete and is not rendered. This is not a style
preference — a video with no text alternative is unusable for a deaf or
hard-of-hearing visitor, and for the much larger group watching with the sound
off.

- Uploaded file → **captionsFile** (a `.vtt`). Add a **transcript** too if you
  have one.
- Embed URL → turn captions on with your provider **and** paste a
  **transcript** here, because we cannot verify the provider's from this side.
- Every video also needs a **posterImage** (or a `posterUrl` in the gallery JSON)
  and alt text on it.

## Gallery Videos JSON

`Gallery` needs more than one video, and this space is at its content type limit,
so gallery items are a JSON list rather than linked entries. The trade-off is
real and worth knowing before you pick `Gallery`:

- Posters are **URLs, not Contentful assets**. They are not resized or converted
  by the Images API, they do not appear in the media library, and their alt text
  comes from the `label` in the JSON rather than an asset Description.
- The JSON editor has no picker, no preview and no validation. A typo is a
  broken tile you only see on the page.

Two to four objects, in the order they should appear. `videoUrl`, `posterUrl` and
`label` are required in each; an object missing any of them is dropped.

```json
[
  {
    "videoUrl": "https://www.youtube.com/embed/aaaaaaaaaaa",
    "posterUrl": "https://images.ctfassets.net/xxxx/still-one.jpg",
    "label": "Fitting the home sleep test",
    "transcript": "Optional transcript for this video."
  },
  {
    "videoUrl": "https://player.vimeo.com/video/123456789",
    "posterUrl": "https://images.ctfassets.net/xxxx/still-two.jpg",
    "label": "Reading your results with a sleep doctor"
  }
]
```

| Key | Required | What it does |
|---|---|---|
| `videoUrl` | Yes | The player URL for the tile. `https://` only. |
| `posterUrl` | Yes | The still shown before playback. `https://` only, 16:9. |
| `label` | Yes | Alt text for the poster and the accessible name of the player. |
| `transcript` | No | Shown in a transcript panel under that tile. |

A tip for `posterUrl`: upload the still to Contentful as a normal asset anyway,
then copy its URL from the media library. You get the CDN and a record of the
file, you just do not get the automatic resizing.

If Gallery becomes a section you reach for often, the right fix is a proper
repeatable Video Item content type. That costs the last free content type slot in
the space, so ask before assuming it — it is a budget decision, not a ticket.

## What this section does *not* control

The band around the section — background colour, top and bottom spacing, content
width — belongs to the **Section** entry this one sits inside.

There is no field for the player controls. The play button, timer, sound,
fullscreen, progress bar, the gallery's dark gradient, the testimonial's pill
buttons and its thumbnail rail are all part of the player and are drawn in one
fixed state in Figma. There is also no field for fonts, colours, the heading
gradient, corner radii, shadows, the video's aspect ratio (it follows the
presentation) or autoplay. Videos do not autoplay: the visitor presses play.

## Adding one to a page

1. Upload the poster image, and the video file if you are hosting it, plus the
   `.vtt` captions if you have them.
2. Open the **Page** entry and add a new **Section** to its section list.
3. On the Section, set the surface, spacing and width you want for the band.
4. In the Section's **Components** field, add a new **Media / Video** entry.
5. Choose the **presentation**, write the heading, then:
   - `Centered` / `Testimonial` — set the **posterImage** and one of
     **videoAsset** / **embedUrl**.
   - `Gallery` — paste the **galleryVideos** JSON and leave the single-video
     fields empty.
6. Add **captionsFile** or **transcript**. The section is skipped without one.
7. Publish the assets, the Media / Video entry *and* the Section — an unpublished
   child does not appear on the live page.

## Applying the schema change

The content type is created by `contentful-migrations/40_mediaVideo.js`:

```bash
npm run migrate -- 40
```

That migration also re-registers the section wrapper's **Components** field with
the full list of section types up to this point. Run it in every environment
before deploying: Contentful's GraphQL API fails the whole page query — while
still returning HTTP 200 with a `null` `data` — if it is asked for a content type
or field the environment does not have, and the page then renders with no
sections at all.
