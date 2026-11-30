
// Media / Video
//
// Figma: Media / Video (node 2316:5772) and Trust / Video (node 2295:8958).
// A centred header over a video: a poster image with a play affordance, in one
// of three treatments.
//
// Two Figma sections, one content type
// ------------------------------------
// Media / Video draws Video-Centered and Video-Gallery; Trust / Video draws
// Video-UGC. Six FRAMEs in total, three presentations x two viewports. There is
// no COMPONENT_SET and no Device axis anywhere in either section, so none of
// this is a Figma variant axis we can mirror — the names below are ours, and the
// desktop/mobile pair inside each presentation is NOT a field. The SCSS owns the
// switch at $sd-type-breakpoint.
//
// The three frames share their entire content shape: eyebrow, two-run title,
// subtitle, and per video a poster, a source and an alt line. Nothing else is
// drawn per item in any frame — no per-video caption, title or duration copy.
// What differs is the arrangement (poster centred / 2x2 grid / portrait player
// beside the text) and the player chrome flavour. That is one editorial axis, so
// it is one `presentation` field with three values, not three content types: the
// space is on the free plan with a hard 25-type limit and one slot spare in the
// whole remaining library.
//
// `Testimonial`, not `UGC`. The enum is editorial language — what an editor
// recognises on the page — not the Figma frame name and not a CSS value.
//
// Video source: two fields, deliberately, not one
// -----------------------------------------------
// A hosted file and a third-party embed are different things with different
// security and privacy properties, and collapsing them into one "video" string
// hides which one an editor picked:
//
//   videoAsset  A file in this Contentful space, served from the Contentful CDN
//               and rendered into a <video> element. No third-party script, no
//               third-party cookies, no iframe. Validated to the `video`
//               mimetype group so an editor cannot point it at a PDF.
//
//   embedUrl    A YouTube / Vimeo / Wistia player URL, interpolated into an
//               iframe `src`. This is author-supplied input reaching an HTML
//               attribute, so the renderer MUST pass it through `safeUrl` from
//               netlify/lib/html.js — that is what rejects javascript:, data:
//               and vbscript: and escapes the rest. safeUrl does not allowlist
//               hosts, so the model does the part it can: the regexp below
//               refuses anything that is not an absolute https:// URL, which
//               rules out protocol-relative and scheme-less values that would
//               otherwise resolve against our own origin. Host allowlisting, if
//               it is wanted, belongs in the renderer where it can be tested.
//
// Both are optional and one of them must be filled — Contentful cannot express
// "exactly one of these two", so the rule is documented and enforced in the
// renderer. If both are set, `videoAsset` wins: the safer source, chosen without
// asking the editor to guess.
//
// Poster and accessible text are not optional extras
// --------------------------------------------------
// A video section with no poster is a grey box on a slow connection, and a video
// with no captions or transcript is unusable for a deaf or hard-of-hearing
// visitor and for anyone reading with the sound off. So the fields exist and are
// documented as a requirement. `captionsFile` (a WebVTT track) is the better
// answer; `transcript` is the acceptable one, and the only one available for a
// third-party embed we do not control. Contentful has no conditional or
// either/or requirement, so the renderer enforces "captions OR transcript" and
// the usage doc says so in plain words.
//
// The Gallery repeater — flagged, not silently paid for
// ----------------------------------------------------
// Gallery draws four videos (2x2 on desktop, stacked on mobile), so it needs a
// repeater. The honest model would be a shared `videoItem` content type, and
// that would spend the LAST free content type slot in the space on this one
// variant. It is not spent here. Instead:
//
//   galleryVideos  a JSON Object field holding an ordered array of
//                  { videoUrl, posterUrl, label, transcript } objects.
//
// Trade-off, stated plainly so nobody discovers it later:
//   * Gallery posters are plain URLs, not Contentful assets. No Images API
//     resizing or format negotiation, no asset-level Description to carry alt
//     text (hence the per-object `label`), and no "where is this used" link.
//   * JSON is a raw-text editor. There is no validation, no picker and no
//     preview; a typo is a broken tile that only shows up on the page.
//   * Every gallery source is an embed URL, so every one of them is
//     author-supplied input into an iframe src and must go through `safeUrl`
//     exactly like `embedUrl` above.
// If the gallery becomes a primary pattern rather than one of three treatments,
// promoting it to a real `videoItem` type is the right fix — and that is a
// budget conversation about the last slot, not a change to make quietly.
//
// Reusing `mediaItem` (31) for the gallery was considered and rejected: its
// `linkUrl` accepts site paths, mailto: and tel:, none of which are valid as a
// video source, and it has nowhere to put captions or a transcript. Widening it
// would make its three existing consumers pay for this section's problem.
//
// Not modelled, on purpose:
//   * The player chrome — play button, time display, sound / fullscreen / more
//     dots, progress bar, the gallery scrim vs the testimonial pills, the
//     testimonial thumbnail rail and its active indicator. It is the player's
//     own UI. Figma draws it in one fixed state (always "play", always ~28%
//     elapsed, always 0:13 / 1:08) with no hover, focus, playing, paused or
//     error state anywhere, so there is nothing here for an editor to set.
//   * Every band colour, radius, shadow, type step and gap in the spec,
//     including the two viewports that disagree about the Testimonial band
//     (#f6f8fe mobile vs --sd-neutral-10 desktop). Design lives in SCSS.
//   * The heading's two faces (Lato 700 on --sd-primary-80, then PT Serif 700
//     filled with $sd-gradients key 1). An editor writes words, not a gradient.
//   * The 16:9 and 9:16 frames. The aspect ratio follows the presentation.
//   * Surface, vertical rhythm and content width of the band around the
//     section — those belong to the `section` wrapper.
//
// See docs/media-video-usage.md and docs/section-authoring.md.

module.exports = function (migration) {
  const mediaVideo = migration.createContentType('mediaVideo')
    .name('Media / Video')
    .description('A video section: a two-part heading over a poster and player, laid out centred, as a gallery, or beside the text as a testimonial. Figma: Media / Video and Trust / Video.')
    .displayField('heading')

  // The one axis the design varies, and the reason one type covers two Figma
  // sections. Required with a default rather than optional: all three values are
  // fully drawn treatments and there is no fourth "unset" drawing to fall back
  // to. Centered is the default because it is the first frame in Media / Video.
  mediaVideo.createField('presentation').name('Presentation').type('Symbol').required(true).validations([
    {
      'in': [
        'Centered',
        'Gallery',
        'Testimonial'
      ],
      'message': 'Choose one of the three drawn treatments.'
    }
  ]).defaultValue({ 'en-US': 'Centered' })

  // Drawn above the heading in every frame but switched off in all six
  // ("Reviews" 2295:8881, "How it works" on the Media frames). The gaps for it
  // exist, so it is an optional slot rather than a field we leave out: fill it
  // and the line renders, leave it empty and the header closes up.
  mediaVideo.createField('eyebrow').name('Eyebrow').type('Symbol').required(false).validations([
    {
      'size': { 'max': 60 },
      'message': 'A few words — "How it works", "Reviews".'
    }
  ])

  // Run 1 of the heading: the sans-serif opening words. Same shape as
  // 30_textHeaderSubhead.js, 34_mediaTiles.js and 36_trustTeam.js.
  // Required — all three presentations lead with the header, and a video band
  // with no heading is an orphan asset on the page.
  mediaVideo.createField('heading').name('Heading').type('Symbol').required(true)

  // Run 2: the serif, gradient-filled closing words. Optional — a single-run
  // heading renders fine, it just loses the flourish.
  mediaVideo.createField('headingEmphasis').name('Heading Emphasis').type('Symbol').required(false)

  // Long Text rather than Rich Text: it is one or two centred sentences in the
  // frames that have it, and Rich Text would offer headings, lists and
  // blockquotes that this section styles none of. Optional — Gallery draws no
  // subtitle at either viewport.
  mediaVideo.createField('subhead').name('Subhead').type('Text').required(false).validations([
    {
      'size': { 'max': 300 },
      'message': 'Keep the subhead to a sentence or two — around 300 characters.'
    }
  ])

  // The still shown before playback, and the only thing on screen until an
  // editor's visitor clicks. Images only.
  //
  // Optional at the schema level, required in practice for Centered and
  // Testimonial: Gallery carries a poster per tile inside `galleryVideos` and
  // never reads this field, and Contentful cannot make a field required for two
  // of three enum values. The renderer treats a Centered or Testimonial entry
  // with no poster as incomplete and skips the section rather than shipping an
  // empty player. Do not "fix" this by marking it required — that would force
  // Gallery editors to upload an image nothing renders.
  mediaVideo.createField('posterImage').name('Poster Image').type('Link').linkType('Asset').required(false).validations([
    {
      'linkMimetypeGroup': ['image'],
      'message': 'Images only — JPG, PNG or WebP.'
    }
  ])

  // Source A: a file hosted in this space. See the header for why the two
  // sources are separate fields. Video mimetypes only.
  mediaVideo.createField('videoAsset').name('Video File').type('Link').linkType('Asset').required(false).validations([
    {
      'linkMimetypeGroup': ['video'],
      'message': 'Video files only — MP4 (H.264) plays everywhere.'
    }
  ])

  // Source B: a third-party player URL, interpolated into an iframe src by the
  // renderer and therefore passed through safeUrl there. https:// only — a
  // protocol-relative or scheme-less value would resolve against our own origin
  // and load nothing, and safeUrl cannot tell the difference.
  mediaVideo.createField('embedUrl').name('Embed URL').type('Symbol').required(false).validations([
    {
      'regexp': { 'pattern': '^https:\\/\\/[^\\s]+$', 'flags': null },
      'message': 'A full https:// player URL, e.g. https://www.youtube.com/embed/VIDEO_ID or https://player.vimeo.com/video/VIDEO_ID.'
    }
  ])

  // The accessible name of the player itself — the iframe `title`, or the
  // <video> element's label. Distinct from the poster's alt text, which lives on
  // the asset's own Description field and describes the still image.
  // Optional: with nothing here the renderer falls back to the section heading,
  // which is a worse name but never an absent one.
  mediaVideo.createField('videoTitle').name('Video Title').type('Symbol').required(false).validations([
    {
      'size': { 'max': 120 },
      'message': 'One short descriptive line — "How a home sleep study works".'
    }
  ])

  // Captions, as a WebVTT track attached to a hosted video. The mimetype group
  // list is broader than it looks deliberately: Contentful classifies a .vtt
  // upload as plaintext or as a generic attachment depending on the content type
  // the browser sent, and a validation that rejects a correct caption file is
  // worse than one that also permits a stray .txt.
  //
  // Only usable with `videoAsset`. A third-party embed carries its own captions
  // inside the provider's player, so for an embed this stays empty and
  // `transcript` is the accessible fallback.
  mediaVideo.createField('captionsFile').name('Captions File (VTT)').type('Link').linkType('Asset').required(false).validations([
    {
      'linkMimetypeGroup': ['plaintext', 'attachment'],
      'message': 'A WebVTT caption file (.vtt).'
    }
  ])

  // The spoken content in text, shown in a disclosure below the player. Long
  // Text, not Rich Text: a transcript is prose and speaker labels, and Rich Text
  // would offer nodes this section has no styles for.
  //
  // Optional only because captions are the better answer when they are
  // available. Every entry needs one or the other; the renderer enforces it.
  mediaVideo.createField('transcript').name('Transcript').type('Text').required(false).validations([
    {
      'size': { 'max': 20000 },
      'message': 'Up to about 20,000 characters — a long-form transcript fits comfortably.'
    }
  ])

  // The Gallery repeater, as JSON rather than a new content type. See the header
  // for the trade-off and for what would justify promoting it. Ignored by
  // Centered and Testimonial, which show exactly one video.
  //
  // Shape — an array, in the order the tiles should read:
  //   [
  //     {
  //       "videoUrl":   "https://www.youtube.com/embed/VIDEO_ID",  // required, https only
  //       "posterUrl":  "https://images.example.com/still.jpg",    // required, https only
  //       "label":      "Fitting the home sleep test",             // required, alt + player title
  //       "transcript": "Optional transcript text for this video."
  //     }
  //   ]
  //
  // Two to four objects. The grid is two across on desktop, so four fills it and
  // an odd count leaves a gap in the last row. Every videoUrl and posterUrl is
  // author-supplied input reaching an attribute: renderer passes both through
  // safeUrl, and drops any object missing videoUrl, posterUrl or label rather
  // than rendering a blank tile.
  mediaVideo.createField('galleryVideos').name('Gallery Videos').type('Object').required(false)

  // Centered draws a lockup in the poster's top-right corner: outlined vector
  // artwork on mobile, and on desktop the same artwork with live Lato 900 text
  // over it. The mobile type step is unknowable from the outlines, so the whole
  // lockup ships as one image rather than as live type an editor could break.
  // Optional, and only read by Centered.
  mediaVideo.createField('badgeImage').name('Badge Image').type('Link').linkType('Asset').required(false).validations([
    {
      'linkMimetypeGroup': ['image'],
      'message': 'Images only — export the lockup as an SVG or a transparent PNG.'
    }
  ])

  mediaVideo.changeFieldControl('presentation', 'builtin', 'dropdown', {
    helpText: 'How the video is laid out. Centered is one large 16:9 poster under the heading. Gallery is a grid of four 16:9 videos. Testimonial is a tall 9:16 phone-shaped player beside the text. All three stack on mobile automatically.'
  })
  mediaVideo.changeFieldControl('eyebrow', 'builtin', 'singleLine', {
    helpText: 'Optional. A short label above the heading, e.g. "How it works". The Figma frames hide it, so leave it empty to match them.'
  })
  mediaVideo.changeFieldControl('heading', 'builtin', 'singleLine', {
    helpText: 'The opening words of the heading, in the sans-serif face. This is also the entry name in the Contentful entry list, so make it recognisable.'
  })
  mediaVideo.changeFieldControl('headingEmphasis', 'builtin', 'singleLine', {
    helpText: 'Optional. The closing words of the same sentence, in the serif face with the brand gradient. Write it as a continuation, not a repeat.'
  })
  mediaVideo.changeFieldControl('subhead', 'builtin', 'multipleLine', {
    helpText: 'Optional. A centred supporting line under the heading. Plain text — no links or formatting. Gallery draws no subhead.'
  })
  mediaVideo.changeFieldControl('posterImage', 'builtin', 'assetLinkEditor', {
    helpText: 'The still shown before the video plays. Required for Centered (16:9, upload at least 1600x900) and Testimonial (9:16, at least 680x1200). Gallery ignores it — its posters live in Gallery Videos. Write the alt text in the asset\'s own Description field.'
  })
  mediaVideo.changeFieldControl('videoAsset', 'builtin', 'assetLinkEditor', {
    helpText: 'Option 1 for the video: a file uploaded to this space. Use MP4 (H.264). Fill in either this or Embed URL, not both — if both are set this one is used.'
  })
  mediaVideo.changeFieldControl('embedUrl', 'builtin', 'singleLine', {
    helpText: 'Option 2 for the video: a YouTube, Vimeo or Wistia player URL. Use the embed/player address (https://www.youtube.com/embed/VIDEO_ID), not the page you watch it on. https:// only.'
  })
  mediaVideo.changeFieldControl('videoTitle', 'builtin', 'singleLine', {
    helpText: 'Optional. What the player is announced as by a screen reader, e.g. "How a home sleep study works". Falls back to the heading if empty. This is not the poster\'s alt text — that goes on the asset.'
  })
  mediaVideo.changeFieldControl('captionsFile', 'builtin', 'assetLinkEditor', {
    helpText: 'Captions for an uploaded video file, as a .vtt file. Every video needs captions or a transcript. Leave empty for an Embed URL — YouTube and Vimeo carry their own captions, so add a Transcript instead.'
  })
  mediaVideo.changeFieldControl('transcript', 'builtin', 'multipleLine', {
    helpText: 'The spoken content as text, shown in a "Read the transcript" panel under the video. Required if there is no Captions File. Plain text — start each new speaker on a new line.'
  })
  mediaVideo.changeFieldControl('galleryVideos', 'builtin', 'objectEditor', {
    helpText: 'Gallery only: 2 to 4 videos as JSON, in the order they should read. Each entry needs "videoUrl" (https embed URL), "posterUrl" (https image URL) and "label" (used as the alt text and the player name); "transcript" is optional. See docs/media-video-usage.md for a copyable example.'
  })
  mediaVideo.changeFieldControl('badgeImage', 'builtin', 'assetLinkEditor', {
    helpText: 'Optional, Centered only: the small card that sits over the top-right of the poster. Export the whole lockup — artwork and words together — as one transparent image.'
  })

  // Register the type on the section wrapper so editors can add it to a page.
  // This list is rebuilt whole each time, so it must name every section type
  // registered so far, in migration order. The repeater item types (mediaItem,
  // reviewItem, disclosureItem) are deliberately absent — they are added from
  // inside their parent section, never straight onto a page.
  migration.editContentType('section')
    .editField('components')
    .items({
      'type': 'Link',
      'linkType': 'Entry',
      'validations': [{ 'linkContentType': ['textContent', 'textHeaderSubhead', 'mediaTiles', 'textDisclosure', 'trustTeam', 'mediaMulticolumn', 'mediaContentMedia', 'mediaVideo'] }]
    })
}
