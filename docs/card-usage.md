# Card Component Usage Examples

## Basic Card Example

Here's how the card component would be structured in Contentful and rendered on the frontend:

### Contentful Content Structure

**Basic Card Entry:**
```json
{
  "title": "Product Feature",
  "content": {
    "json": {
      "nodeType": "document",
      "content": [
        {
          "nodeType": "paragraph",
          "content": [
            {
              "nodeType": "text",
              "value": "Discover our amazing new feature that will revolutionize your workflow."
            }
          ]
        }
      ]
    }
  },
  "image": {
    "url": "https://images.ctfassets.net/space/image.jpg",
    "title": "Product Feature Image",
    "width": 400,
    "height": 300
  },
  "imagePosition": "Top",
  "style": "Default",
  "size": "Default",
  "hover": true,
  "link": "/features/new-feature",
  "linkText": "Learn More"
}
```

### Generated HTML Output

```html
<div class="uk-card uk-card-default uk-card-hover" id="card-id">
  <div class="uk-card-media-top">
    <img src="https://images.ctfassets.net/space/image.jpg" 
         alt="Product Feature Image" 
         loading="lazy" 
         width="400" 
         height="300">
  </div>
  <div class="uk-card-body">
    <h3 class="uk-card-title">Product Feature</h3>
    <div>
      <p>Discover our amazing new feature that will revolutionize your workflow.</p>
    </div>
    <a href="/features/new-feature" class="uk-button uk-button-text">Learn More</a>
  </div>
</div>
```

## Advanced Card Examples

### Card with Header and Footer
```json
{
  "headerTitle": "News Update",
  "content": {
    "json": {
      "nodeType": "document",
      "content": [
        {
          "nodeType": "paragraph",
          "content": [
            {
              "nodeType": "text",
              "value": "Stay informed with our latest company news and updates."
            }
          ]
        }
      ]
    }
  },
  "footerContent": "Published: June 21, 2025",
  "style": "Primary",
  "size": "Large"
}
```

### Card with Badge
```json
{
  "title": "Premium Feature",
  "badge": "NEW",
  "content": {
    "json": {...}
  },
  "style": "Secondary",
  "hover": true
}
```

### Clickable Card (Full Card Link)
```json
{
  "title": "View Product",
  "content": {
    "json": {...}
  },
  "link": "/products/amazing-product",
  "hover": true
}
```

### Card with Side Image
```json
{
  "title": "Feature Highlight",
  "content": {
    "json": {...}
  },
  "image": {
    "url": "https://images.ctfassets.net/space/side-image.jpg",
    "title": "Feature Image"
  },
  "imagePosition": "Left",
  "style": "Default"
}
```

## Style Variations

### Primary Card
- Uses primary color scheme
- Great for call-to-action cards
- Higher visual prominence

### Secondary Card
- Uses secondary background color
- Good for complementary content
- Subtle emphasis

### Default Card
- Standard card appearance
- Versatile for most content
- Clean, minimal styling

## Size Variations

### Small Cards
- Reduced padding
- Compact layout
- Good for grid layouts with many items

### Large Cards
- Increased padding
- More spacious layout
- Good for featured content

## Image Positioning

### Top/Bottom Images
- Full-width images
- Good for landscape photos
- Standard card layout

### Left/Right Images
- Side-by-side layout
- Good for portraits or icons
- Requires grid system for proper alignment

## Integration with Grid System

Cards work well with UI Kit's grid system:

```html
<div class="uk-grid-match uk-child-width-1-3@m" uk-grid>
  <!-- Multiple card components will be inserted here -->
</div>
```

The card component automatically integrates with:
- Contentful Live Preview
- Page template system
- UI Kit grid components
- Dynamic component loading

## Best Practices

1. **Image Optimization**: Use appropriate image sizes and formats
2. **Content Length**: Keep card content concise for better layout
3. **Hover Effects**: Use sparingly for better UX
4. **Grid Layouts**: Use UK Grid for multi-card layouts
5. **Accessibility**: Ensure proper alt text for images and clear link text
