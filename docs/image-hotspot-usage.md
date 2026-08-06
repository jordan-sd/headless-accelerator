# Image Hotspot Component Usage

## Overview

The Image Hotspot component creates interactive images with clickable markers that reveal additional content in drops. It combines UI Kit's Marker and Drop components to provide an engaging way to showcase detailed information about specific areas of an image.

## Contentful Setup

The image hotspot component requires two content types. Run these migrations in order:

```bash
# Create hotspot content type (individual markers)
npx contentful-migration --space-id YOUR_SPACE_ID --access-token YOUR_ACCESS_TOKEN contentful-migrations/06_hotspot.js

# Create image hotspot content type (main component)
npx contentful-migration --space-id YOUR_SPACE_ID --access-token YOUR_ACCESS_TOKEN contentful-migrations/07_imageHotspot.js
```

## Features

- **Interactive Markers**: Clickable or hoverable markers positioned anywhere on an image
- **Rich Content Drops**: Support for rich text and HTML content in marker drops
- **Flexible Positioning**: Percentage-based positioning for responsive layouts
- **Customizable Appearance**: Multiple marker colors, drop sizes, and animations
- **Trigger Options**: Hover, click, or combined interaction modes
- **Responsive Design**: Markers and drops adapt to different screen sizes
- **Accessibility**: Keyboard navigation and screen reader support

## Content Structure

### Hotspot Content Type

Individual markers with the following fields:

```json
{
  "title": "Product Feature",
  "positionX": 45.5,
  "positionY": 30.2,
  "content": {
    "json": {
      "nodeType": "document",
      "content": [
        {
          "nodeType": "paragraph",
          "content": [
            {
              "nodeType": "text",
              "value": "This innovative feature provides enhanced functionality..."
            }
          ]
        }
      ]
    }
  },
  "dropPosition": "bottom-center",
  "triggerMode": "hover",
  "markerColor": "light",
  "dropWidth": "medium",
  "animation": "fade"
}
```

### Image Hotspot Content Type

Main component containing image and hotspot references:

```json
{
  "title": "Product Overview",
  "image": {
    "url": "https://images.ctfassets.net/space/product-image.jpg",
    "title": "Product Image",
    "width": 1200,
    "height": 800
  },
  "hotspots": [
    "hotspot-reference-1",
    "hotspot-reference-2",
    "hotspot-reference-3"
  ],
  "imageClass": "uk-border-rounded",
  "containerClass": "uk-width-expand"
}
```

## Generated HTML Output

```html
<div class="uk-inline uk-width-expand" id="imagehotspot-id">
  <h3 class="uk-margin-bottom">Product Overview</h3>
  
  <!-- Main Image -->
  <img src="https://images.ctfassets.net/space/product-image.jpg" 
       alt="Product Image" 
       class="uk-border-rounded" 
       loading="lazy" 
       width="1200" 
       height="800">
  
  <!-- Hotspot Markers -->
  <a href="#" 
     uk-marker 
     class="uk-position-absolute uk-transform-center uk-light" 
     style="left: 45.5%; top: 30.2%;" 
     aria-label="Product Feature">
  </a>
  
  <!-- Drop Content -->
  <div class="uk-card uk-card-body uk-card-default uk-drop uk-width-medium" 
       uk-drop="pos: bottom-center; mode: hover; animation: uk-animation-fade; delay-hide: 100; offset: 15">
    <h4 class="uk-card-title uk-margin-remove-bottom">Product Feature</h4>
    <div class="uk-margin-small-top">
      <p>This innovative feature provides enhanced functionality...</p>
    </div>
  </div>
</div>
```

## Configuration Options

### Hotspot Positioning

- **positionX**: Horizontal position as percentage (0-100)
- **positionY**: Vertical position as percentage (0-100)

```json
{
  "positionX": 25.5,  // 25.5% from left edge
  "positionY": 60.0   // 60% from top edge
}
```

### Drop Positioning

Control where the drop appears relative to the marker:

- **Top**: `top-left`, `top-center`, `top-right`
- **Bottom**: `bottom-left`, `bottom-center`, `bottom-right`
- **Left**: `left-top`, `left-center`, `left-bottom`
- **Right**: `right-top`, `right-center`, `right-bottom`

### Trigger Modes

- **hover**: Show drop on mouse hover (default)
- **click**: Show drop on click only
- **hover,click**: Show drop on both hover and click

### Marker Colors

- **default**: Standard marker appearance
- **light**: Optimized for dark images (`uk-light` class)
- **dark**: Optimized for light images (`uk-dark` class)

### Drop Widths

- **auto**: Content-based width
- **small**: `uk-width-small`
- **medium**: `uk-width-medium` (default)
- **large**: `uk-width-large`
- **xlarge**: `uk-width-xlarge`

### Animations

- **fade**: Smooth fade in/out (default)
- **slide**: Slide animation from bottom
- **reveal**: Reveal animation from bottom

## Usage Examples

### Product Showcase

```json
{
  "title": "New Smartphone Features",
  "image": {
    "url": "https://images.ctfassets.net/space/smartphone.jpg",
    "title": "Smartphone"
  },
  "hotspots": [
    {
      "title": "Camera",
      "positionX": 50,
      "positionY": 25,
      "content": {
        "json": {
          "nodeType": "document",
          "content": [
            {
              "nodeType": "paragraph",
              "content": [
                {
                  "nodeType": "text",
                  "value": "Professional-grade 48MP camera with AI enhancement"
                }
              ]
            }
          ]
        }
      },
      "dropPosition": "bottom-center",
      "triggerMode": "hover",
      "dropWidth": "medium"
    },
    {
      "title": "Display",
      "positionX": 50,
      "positionY": 50,
      "content": {
        "json": {
          "nodeType": "document",
          "content": [
            {
              "nodeType": "paragraph",
              "content": [
                {
                  "nodeType": "text",
                  "value": "6.7-inch OLED display with 120Hz refresh rate"
                }
              ]
            }
          ]
        }
      },
      "dropPosition": "right-center",
      "triggerMode": "click",
      "dropWidth": "large"
    }
  ]
}
```

### Interactive Diagram

```json
{
  "title": "System Architecture",
  "image": {
    "url": "https://images.ctfassets.net/space/architecture.jpg",
    "title": "System Diagram"
  },
  "hotspots": [
    {
      "title": "API Gateway",
      "positionX": 20,
      "positionY": 30,
      "htmlContent": "<p><strong>API Gateway</strong></p><ul><li>Rate limiting</li><li>Authentication</li><li>Load balancing</li></ul>",
      "dropPosition": "right-center",
      "triggerMode": "click",
      "markerColor": "dark",
      "animation": "slide"
    }
  ],
  "containerClass": "uk-width-expand"
}
```

### Location Map

```json
{
  "title": "Office Locations",
  "image": {
    "url": "https://images.ctfassets.net/space/world-map.jpg",
    "title": "World Map"
  },
  "hotspots": [
    {
      "title": "New York Office",
      "positionX": 25,
      "positionY": 40,
      "content": {
        "json": {
          "nodeType": "document",
          "content": [
            {
              "nodeType": "paragraph",
              "content": [
                {
                  "nodeType": "text",
                  "value": "123 Broadway, New York, NY 10001"
                }
              ]
            },
            {
              "nodeType": "paragraph",
              "content": [
                {
                  "nodeType": "text",
                  "value": "Phone: +1 (555) 123-4567"
                }
              ]
            }
          ]
        }
      },
      "dropPosition": "top-center",
      "triggerMode": "hover,click"
    }
  ]
}
```

## Advanced Styling

### Custom CSS Classes

Use the `imageClass` and `containerClass` fields for custom styling:

```json
{
  "imageClass": "uk-border-rounded uk-box-shadow-large",
  "containerClass": "uk-width-expand uk-text-center"
}
```

### Responsive Images

The component automatically handles responsive images:

```scss
.uk-inline {
  img {
    max-width: 100%;
    height: auto;
    display: block;
  }
}
```

### Custom Marker Styling

Override marker appearance:

```scss
.uk-inline [uk-marker] {
  // Custom marker styles
  background: rgba(255, 0, 0, 0.8);
  border: 2px solid white;
  
  &:hover {
    background: rgba(255, 0, 0, 1);
    transform: scale(1.2) translate(-50%, -50%);
  }
}
```

### Drop Customization

Style drop content:

```scss
.uk-inline .uk-drop {
  // Custom drop styles
  border-radius: 8px;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
  
  .uk-card-title {
    color: #0066cc;
    font-weight: bold;
  }
}
```

## Performance Considerations

1. **Image Optimization**: Use appropriately sized images for your layout
2. **Hotspot Limit**: Recommend maximum 8-10 hotspots per image for usability
3. **Content Length**: Keep drop content concise for better user experience
4. **Mobile Considerations**: Test touch interactions on mobile devices

## Accessibility

The component includes built-in accessibility features:

- **ARIA Labels**: Each marker has descriptive aria-label
- **Keyboard Navigation**: Markers are keyboard accessible
- **Focus Management**: Clear focus indicators
- **Screen Reader Support**: Proper semantic markup

### Accessibility Best Practices

```json
{
  "title": "Descriptive hotspot title for screen readers",
  "content": {
    "json": {
      "nodeType": "document",
      "content": [
        {
          "nodeType": "paragraph",
          "content": [
            {
              "nodeType": "text",
              "value": "Clear, descriptive content that explains the hotspot"
            }
          ]
        }
      ]
    }
  }
}
```

## Mobile Optimization

### Touch-Friendly Design

- Markers are sized appropriately for touch targets
- Drop positioning adjusts for mobile viewports
- Hover interactions work on touch devices

### Responsive Positioning

Hotspot positions are percentage-based, ensuring they remain accurate across device sizes:

```json
{
  "positionX": 50,  // Always 50% from left, regardless of image size
  "positionY": 30   // Always 30% from top, regardless of image size
}
```

## Integration

The Image Hotspot component automatically integrates with:
- Contentful Live Preview
- Page template system
- UI Kit responsive utilities
- SEO meta tags (when title is provided)
- Accessibility standards

## Best Practices

1. **Strategic Placement**: Position hotspots on visually distinct areas
2. **Clear Labels**: Use descriptive titles for better accessibility
3. **Consistent Interaction**: Use the same trigger mode throughout an image
4. **Content Quality**: Provide valuable, concise information in drops
5. **Visual Hierarchy**: Use appropriate drop sizes for content importance
6. **Testing**: Test on various devices and screen sizes

This component provides a powerful way to create interactive, engaging visual content that enhances user experience while maintaining accessibility and performance standards.
