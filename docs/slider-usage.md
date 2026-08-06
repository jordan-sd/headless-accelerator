# Slider Component Usage Guide

The Slider component creates a responsive carousel slider using UI Kit's slider functionality. It supports various layouts, navigation options, and content types.

## Content Types

### SliderItem (Individual Slides)
Each slide can contain:
- **Title**: Slide headline
- **Content**: Rich text content
- **HTML Content**: Custom HTML content
- **Image**: Optional image with positioning options
- **Link**: Call-to-action button or link

### Slider (Main Component)
The main slider configuration includes:
- **Slides**: Collection of SliderItem entries
- **Layout Options**: Width, gap, responsive settings
- **Behavior**: Autoplay, infinite scroll, centering
- **Navigation**: Arrows, dots, or both
- **Styling**: Classes and positioning

## Image Position Options

### Background
- Image covers the entire slide area
- Content overlays on top with positioning options
- Best for hero-style slides with dramatic images

### Above/Below Content
- Image positioned above or below text content
- Good for balanced content presentation

### Left/Right Content
- Side-by-side layout with image and content
- Responsive on mobile (stacks vertically)

### Default (Card Style)
- Image as card header with content below
- Clean, structured presentation

## Configuration Options

### Slide Layout
```javascript
// Width options (responsive)
slideWidth: '1-3'        // 3 slides per view
slideWidthTablet: '1-2'  // 2 slides on tablet
slideWidthDesktop: '1-4' // 4 slides on desktop

// Gap between slides
gap: 'medium'            // none, small, medium, large, collapse
```

### Behavior
```javascript
autoplay: true           // Enable autoplay
autoplayInterval: 5000   // 5 seconds between slides
pauseOnHover: true       // Pause on mouse hover
infinite: true           // Loop infinitely
center: true             // Center active slide
sets: true               // Move by slide sets
```

### Navigation
```javascript
navigation: 'both'       // none, arrows, dots, both, outside-arrows
navigationStyle: 'light' // default, primary, light, dark
```

### Advanced Options
```javascript
parallax: true           // Parallax scrolling effect
viewportHeight: true     // Full viewport height
minHeight: 400           // Minimum height in pixels
```

## Content Position (for Background Images)

When using `imagePosition: 'background'`, content can be positioned:
- `top-left`, `top-center`, `top-right`
- `center-left`, `center`, `center-right`  
- `bottom-left`, `bottom-center`, `bottom-right`

## Link Styles

Call-to-action buttons can use these styles:
- `button-default`: Standard button
- `button-primary`: Primary brand button
- `button-secondary`: Secondary button
- `button-danger`: Warning/delete button
- `button-text`: Text-style button
- `link`: Simple underlined link

## Implementation Examples

### Basic Image Slider
```javascript
// Slider configuration
{
  slideWidth: '1-1',
  slideWidthTablet: '1-1', 
  slideWidthDesktop: '1-1',
  autoplay: true,
  navigation: 'both'
}

// SliderItem configuration
{
  imagePosition: 'background',
  contentPosition: 'center',
  overlayColor: 'dark'
}
```

### Product Showcase
```javascript
// Slider configuration
{
  slideWidth: '1-1',
  slideWidthTablet: '1-2',
  slideWidthDesktop: '1-3',
  gap: 'medium',
  navigation: 'arrows'
}

// SliderItem configuration
{
  imagePosition: 'above-content',
  link: '/products/example',
  linkText: 'View Product',
  linkStyle: 'button-primary'
}
```

### Testimonial Carousel
```javascript
// Slider configuration
{
  slideWidth: '1-1',
  center: true,
  autoplay: true,
  autoplayInterval: 8000,
  navigation: 'dots'
}

// SliderItem configuration (text only)
{
  // No image, just title and content
}
```

### Hero Banner Slider
```javascript
// Slider configuration
{
  slideWidth: '1-1',
  viewportHeight: true,
  autoplay: true,
  navigation: 'both',
  navigationStyle: 'light'
}

// SliderItem configuration
{
  imagePosition: 'background',
  contentPosition: 'center',
  overlayColor: 'dark'
}
```

## Accessibility Features

- **Keyboard Navigation**: Arrow keys, Home/End keys
- **Screen Reader Support**: Proper ARIA labels and roles
- **Focus Management**: Visible focus indicators
- **Reduced Motion**: Respects `prefers-reduced-motion`
- **Autoplay Control**: Pauses on focus/hover

## Best Practices

### Performance
- Use appropriate image sizes and formats
- Enable lazy loading for images
- Limit autoplay interval to reasonable times (3-8 seconds)

### Content
- Keep slide content concise and scannable
- Ensure sufficient contrast for overlay text
- Provide meaningful alt text for images
- Use consistent content structure across slides

### Responsive Design
- Test on various screen sizes
- Consider different slide counts per breakpoint
- Ensure touch/swipe works on mobile devices

### Navigation
- Always provide navigation for non-autoplay sliders
- Use appropriate navigation style for your design
- Consider outside arrows for better visibility

## Troubleshooting

### Common Issues

**Slides not showing properly**
- Check that slides collection has valid SliderItem entries
- Verify image URLs are accessible
- Ensure proper width classes are set

**Navigation not working**
- Verify navigation type is set correctly
- Check that UI Kit JavaScript is loaded
- Ensure no conflicting CSS overrides

**Autoplay not working**
- Check autoplay is enabled in configuration
- Verify autoplayInterval is a valid number
- Ensure no focus/hover states are interfering

**Images not displaying**
- Verify image assets exist in Contentful
- Check image permissions and URLs
- Ensure proper loading attributes

### Browser Support
- Modern browsers with CSS Grid support
- IE11+ with polyfills
- Touch devices for swipe navigation
- Keyboard navigation support

## Migration Commands

```bash
# Run migrations in correct order
cd contentful-migrations

# Create slider item content type first
npm run migrate 11_sliderItem.js

# Then create main slider content type
npm run migrate 12_slider.js
```

## Related Documentation
- [UI Kit Slider Documentation](https://getuikit.com/docs/slider)
- [Contentful GraphQL Patterns](./contentful-graphql-patterns.md)
- [Component Development Guide](../README.md)
