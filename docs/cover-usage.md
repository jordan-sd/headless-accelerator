# Cover Component Usage

## Overview

The Cover component creates full-coverage media containers using UI Kit's cover functionality. It supports images, videos, and embedded content (like iframes) that scale to cover their container while maintaining aspect ratio.

## Contentful Setup

The cover component expects an existing `cover` content type in Contentful. If it doesn't exist, you can create it using the migration:

```bash
npx contentful-migration --space-id YOUR_SPACE_ID --access-token YOUR_ACCESS_TOKEN contentful-migrations/03_cover.js
```

## Features

- **Media Flexibility**: Supports images, videos, and embedded content
- **Responsive Design**: Maintains aspect ratio with responsive containers
- **Lazy Loading**: Automatic lazy loading for performance
- **Embed Support**: Direct embed code support for iframes
- **UI Kit Integration**: Uses UI Kit's cover component for optimal scaling

## Content Structure

### Contentful Fields

```json
{
  "title": "Hero Banner",
  "media": {
    "url": "https://images.ctfassets.net/space/hero-image.jpg",
    "title": "Hero Image",
    "description": "Main hero banner image",
    "contentType": "image/jpeg"
  },
  "embedCode": "<iframe src='https://www.youtube.com/embed/...' frameborder='0'></iframe>",
  "responsive": true,
  "height": 600,
  "width": 1200
}
```

### Generated HTML Output

#### Image Cover
```html
<div class="uk-cover-container" id="cover-id">
  <canvas width="1200" height="600"></canvas>
  <img src="https://images.ctfassets.net/space/hero-image.jpg" 
       alt="Hero Image" 
       loading="lazy" 
       uk-cover="true">
</div>
```

#### Video Cover
```html
<div class="uk-cover-container" id="cover-id">
  <canvas width="1200" height="600"></canvas>
  <video src="https://videos.ctfassets.net/space/hero-video.mp4" 
         loading="lazy" 
         loop="true" 
         playsinline="true" 
         autoplay="true" 
         muted="true" 
         uk-cover="true"></video>
</div>
```

#### Embed Cover
```html
<div class="uk-cover-container" id="cover-id">
  <canvas width="1200" height="600"></canvas>
  <iframe src="https://www.youtube.com/embed/..." 
          frameborder="0" 
          uk-cover="true"></iframe>
</div>
```

## Content Types

### Image Cover
Best for: Hero banners, backgrounds, featured images
- Supports all image formats (JPEG, PNG, WebP, SVG)
- Automatic lazy loading
- Maintains aspect ratio while covering container

### Video Cover
Best for: Video backgrounds, promotional content
- Supports video file formats (MP4, WebM, etc.)
- Automatic lazy loading
- Loops continuously
- Autoplays muted and inline, satisfying browser autoplay policies

### Embed Cover
Best for: YouTube videos, interactive content, maps
- Direct iframe embedding
- Supports any embeddable content
- Custom embed code control

## Usage Examples

### Hero Image Banner
```json
{
  "title": "Homepage Hero",
  "media": {
    "url": "https://images.ctfassets.net/space/hero.jpg",
    "title": "Hero Banner",
    "contentType": "image/jpeg"
  },
  "responsive": true,
  "height": 600,
  "width": 1920
}
```

### Video Background
```json
{
  "title": "Video Background",
  "media": {
    "url": "https://videos.ctfassets.net/space/background.mp4",
    "title": "Background Video",
    "contentType": "video/mp4"
  },
  "responsive": true,
  "height": 720,
  "width": 1280
}
```

### YouTube Embed
```json
{
  "title": "Product Demo",
  "embedCode": "<iframe width='560' height='315' src='https://www.youtube.com/embed/dQw4w9WgXcQ' frameborder='0' allowfullscreen></iframe>",
  "responsive": true,
  "height": 315,
  "width": 560
}
```

### Full-Screen Cover
```json
{
  "title": "Full Screen Hero",
  "media": {
    "url": "https://images.ctfassets.net/space/fullscreen.jpg",
    "contentType": "image/jpeg"
  },
  "responsive": true,
  "height": 1080,
  "width": 1920
}
```

## Responsive Behavior

When `responsive: true` and dimensions are provided:
- Creates a canvas element with specified dimensions
- Maintains aspect ratio across all screen sizes
- Prevents layout shift during loading
- Scales media to cover entire container

## Advanced Usage

### Cover with Overlay Content
Combine with other components for overlaid content:

```html
<div class="uk-position-relative">
  <!-- Cover component renders here -->
  <div class="uk-position-cover uk-flex uk-flex-center uk-flex-middle">
    <div class="uk-text-center uk-light">
      <h1>Overlay Title</h1>
      <p>Overlay content</p>
    </div>
  </div>
</div>
```

### Section Background
Use as section background:

```scss
.hero-section {
  min-height: 100vh;
  position: relative;
  
  .uk-cover-container {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    z-index: -1;
  }
}
```

## Performance Considerations

1. **Image Optimization**: Use appropriate image sizes and formats
2. **Lazy Loading**: Automatic lazy loading reduces initial page load
3. **Aspect Ratios**: Provide accurate width/height to prevent layout shift
4. **Video Files**: Compress videos for web delivery
5. **Embed Content**: Consider loading performance of third-party embeds

## Accessibility

- Ensure media has descriptive alt text (images) or titles
- Provide alternative content for users who cannot view media
- Videos autoplay muted on loop with no controls; avoid content that flashes or distracts, and respect `prefers-reduced-motion` where possible
- Test with screen readers

## Browser Support

The cover component leverages UI Kit's cover functionality:
- Modern browsers with CSS object-fit support
- Graceful degradation for older browsers
- Canvas elements ensure consistent aspect ratios

## Styling

### Custom Overlay Styles
```scss
.uk-cover-container {
  &::after {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.3); // Dark overlay
    z-index: 1;
  }
}
```

### Responsive Sizing
```scss
.cover-hero {
  height: 50vh;
  
  @media (min-width: 768px) {
    height: 70vh;
  }
  
  @media (min-width: 1200px) {
    height: 100vh;
  }
}
```

## Integration

The cover component automatically integrates with:
- Contentful Live Preview
- Page template system
- UI Kit responsive utilities
- Section background systems
- Grid layouts
