# Slideshow Component Usage Guide

The Slideshow component creates a full-screen slideshow using UI Kit's slideshow functionality. It supports background images, videos, content overlays, animations, and various navigation options.

## Content Types

### SlideshowSlide (Individual Slides)
Each slide can contain:
- **Title**: Slide headline
- **Content**: Rich text content overlay
- **HTML Content**: Custom HTML content overlay
- **Background Image**: Full-screen background image
- **Background Video**: Video file or external URL (YouTube, Vimeo)
- **Content Positioning**: Where to place overlay content
- **Ken Burns Effect**: Animated zoom/pan effect
- **Parallax Effects**: Custom parallax animations
- **Link**: Call-to-action button

### Slideshow (Main Component)
The main slideshow configuration includes:
- **Slides**: Collection of SlideshowSlide entries
- **Animation**: Transition type between slides
- **Behavior**: Autoplay, infinite scroll, dragging
- **Sizing**: Aspect ratio, min/max height, viewport height
- **Navigation**: Arrows, dots, thumbnails
- **Parallax**: Scroll-based animations

## Animation Types

### Slide Transitions
- **slide**: Slides move side by side (default)
- **fade**: Slides fade in/out
- **scale**: Slides scale up and fade out
- **pull**: Slides are pulled from the deck
- **push**: Slides are pushed to the deck

## Background Media Options

### Images
- High-resolution background images with cover positioning
- Support for Ken Burns effect (animated zoom/pan)
- Lazy loading for performance

### Videos
- **Direct video files**: MP4, WebM, etc. (autoplay, loop, muted)
- **External videos**: YouTube, Vimeo embeds with iframe
- Automatic pause when not visible

## Content Positioning

Content overlays can be positioned in 9 locations:
- `top-left`, `top-center`, `top-right`
- `center-left`, `center`, `center-right`
- `bottom-left`, `bottom-center`, `bottom-right`

## Content Sizing

Content overlay areas can have different sizes:
- `small`: Minimal padding
- `medium`: Standard padding
- `large`: Generous padding
- `xlarge`: Maximum padding

## Overlay Styles

Content can have different overlay treatments:
- `none`: No overlay background
- `light`: Light text styling
- `dark`: Dark text styling
- `primary`: Primary color theme
- `secondary`: Secondary color theme
- `overlay-default`: Semi-transparent background
- `overlay-primary`: Primary colored background

## Ken Burns Effect

Animated zoom and pan effects for background images:
- **Direction**: Normal or reverse
- **Transform Origin**: Where the animation starts (9 positions)
- Creates cinematic motion for static images

## Parallax Effects

Custom parallax animations using UI Kit syntax:
```javascript
// Example parallax effects
"x: 100,-100"                    // Move horizontally
"y: 50,-50"                      // Move vertically  
"scale: 1.2,1"                   // Scale effect
"opacity: 0,1,0"                 // Fade in/out
"x: 100,0,0; opacity: 1,1,0"     // Combined effects
```

## Navigation Options

### Arrow Navigation
- **inside**: Arrows overlaid on slides
- **outside**: Arrows positioned outside slideshow
- **bottom**: Arrows at bottom corners

### Dot Navigation
- **inside**: Dots overlaid on slides
- **bottom**: Dots positioned below slideshow
- **both**: Arrows + dots combined

### Thumbnail Navigation
- Custom thumbnail grid (falls back to dots)

## Configuration Examples

### Hero Banner Slideshow
```javascript
// Slideshow configuration
{
  animation: 'fade',
  autoplay: true,
  autoplayInterval: 6000,
  ratio: '16:9',
  navigation: 'both',
  navigationStyle: 'light'
}

// SlideshowSlide configuration
{
  backgroundImage: 'hero-image.jpg',
  contentPosition: 'center',
  contentSize: 'large',
  overlayStyle: 'overlay-primary',
  kenBurnsEffect: true
}
```

### Product Showcase
```javascript
// Slideshow configuration
{
  animation: 'slide',
  autoplay: false,
  ratio: '4:3',
  navigation: 'arrows',
  navigationPosition: 'outside'
}

// SlideshowSlide configuration
{
  backgroundImage: 'product-image.jpg',
  contentPosition: 'bottom-center',
  contentSize: 'medium',
  overlayStyle: 'overlay-default'
}
```

### Video Background
```javascript
// Slideshow configuration
{
  animation: 'fade',
  autoplay: true,
  viewportHeight: true,
  navigation: 'dots'
}

// SlideshowSlide configuration
{
  backgroundVideo: 'background-video.mp4',
  contentPosition: 'center',
  overlayStyle: 'light'
}
```

### Parallax Slideshow
```javascript
// Slideshow configuration
{
  parallax: true,
  parallaxStart: '100%',
  parallaxEnd: '100%',
  navigation: 'none'
}

// SlideshowSlide configuration
{
  parallaxEffects: 'x: 100,-100; scale: 1.2,1'
}
```

## Sizing Options

### Aspect Ratios
- `16:9`: Widescreen (default)
- `4:3`: Standard
- `3:2`: Photography
- `21:9`: Ultra-wide
- `1:1`: Square
- `9:16`: Portrait/mobile
- `false`: No fixed ratio

### Height Controls
```javascript
minHeight: 400        // Minimum height in pixels
maxHeight: 800        // Maximum height in pixels
viewportHeight: true  // Full viewport height
viewportMinHeight: 300 // Minimum when using viewport height
```

## Advanced Features

### Transition Effects
Content can have independent transition animations:
- `fade`, `scale-up`, `scale-down`
- `slide-top`, `slide-bottom`, `slide-left`, `slide-right`

### Behavior Controls
```javascript
autoplay: true           // Enable autoplay
autoplayInterval: 7000   // 7 seconds between slides
pauseOnHover: true       // Pause on mouse hover
infinite: true           // Loop infinitely
draggable: true          // Touch/mouse dragging
easing: 'ease-in-out'    // Animation timing
velocity: 1.5            // Animation speed
startIndex: 2            // Start at specific slide
```

## Accessibility Features

- **Keyboard Navigation**: Arrow keys, Home/End keys
- **Screen Reader Support**: Proper ARIA labels and roles
- **Focus Management**: Visible focus indicators
- **Reduced Motion**: Respects `prefers-reduced-motion`
- **Autoplay Control**: Pauses on focus/hover
- **Video Controls**: Automatic pause/resume for videos

## Best Practices

### Performance
- Optimize images for web (WebP format recommended)
- Use appropriate video formats and compression
- Limit autoplay interval to reasonable times (5-10 seconds)
- Enable lazy loading for background images

### Content
- Ensure sufficient contrast for overlay text
- Keep slide content concise and readable
- Provide meaningful alt text for background images
- Test readability across different slide backgrounds

### Responsive Design
- Test on various screen sizes and orientations
- Consider different aspect ratios for mobile
- Ensure touch/swipe works smoothly
- Verify navigation accessibility on mobile

### Accessibility
- Provide pause/play controls for autoplay slideshows
- Ensure keyboard navigation works properly
- Use appropriate heading hierarchy in slide content
- Test with screen readers

## Troubleshooting

### Common Issues

**Background images not showing**
- Verify image URLs are accessible
- Check image file formats (JPG, PNG, WebP)
- Ensure proper aspect ratios

**Videos not playing**
- Verify video files are web-optimized
- Check autoplay policies in browsers
- Ensure videos are muted for autoplay
- Test external video URLs

**Navigation not working**
- Verify navigation type is set correctly
- Check that UI Kit JavaScript is loaded
- Ensure no conflicting CSS

**Autoplay not working**
- Check browser autoplay policies
- Verify autoplay settings in configuration
- Ensure no focus states are interfering

**Content not positioned correctly**
- Check content position settings
- Verify overlay styles are applied
- Test responsive behavior

### Browser Support
- Modern browsers with CSS Grid and Flexbox
- IE11+ with polyfills
- Touch devices for swipe navigation
- Video autoplay support varies by browser

## Migration Commands

```bash
# Run migrations in correct order
cd contentful-migrations

# Create slideshow slide content type first
npm run migrate 13_slideshowSlide.js

# Then create main slideshow content type
npm run migrate 14_slideshow.js
```

## Related Documentation
- [UI Kit Slideshow Documentation](https://getuikit.com/docs/slideshow)
- [Slider Component Usage](./slider-usage.md) - For comparison with slider component
- [Contentful GraphQL Patterns](./contentful-graphql-patterns.md)
- [Component Development Guide](../README.md)
