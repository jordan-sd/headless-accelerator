# Tile Component Usage

## Overview

The Tile component creates styled content blocks using UI Kit's tile system. Tiles are useful for creating visually distinct sections with different background colors and styles. They can contain text content, HTML, or other components like cards.

## Features

- **Multiple Styles**: Default, Muted, Primary, and Secondary color schemes
- **Flexible Padding**: Control padding with small, large, or remove options
- **Color Preservation**: Prevent inverse styling on primary/secondary tiles
- **Rich Content**: Support for rich text, HTML, and child components
- **Nested Components**: Can contain other components like cards, articles, etc.

## Contentful Setup

### Content Type Fields

#### Basic Fields

**Title** (Optional, Short Text)
- Tile heading displayed at the top
- Uses `uk-tile-title` styling
- Typically rendered as an `<h3>` element

**Content** (Optional, Rich Text)
- Main content area using Contentful's rich text editor
- Converted to HTML using `documentToHtmlString`
- Supports paragraphs, lists, links, etc.

**HTML Content** (Optional, Long Text)
- Alternative to rich text for custom HTML
- Useful for embedding custom markup or scripts
- Rendered directly without sanitization

#### Styling Options

**Style** (Required, Dropdown)
- Controls the tile's background and text color
- Options:
  - **Default**: Light gray background with dark text
  - **Muted**: Slightly darker gray background
  - **Primary**: Brand primary color (typically blue/dark)
  - **Secondary**: Brand secondary color
- Maps to UI Kit classes: `uk-tile-default`, `uk-tile-muted`, `uk-tile-primary`, `uk-tile-secondary`

**Padding** (Optional, Dropdown)
- Controls spacing inside the tile
- Options:
  - **Default**: Standard UI Kit tile padding
  - **Small**: Reduced padding (`uk-padding-small`)
  - **Large**: Increased padding (`uk-padding-large`)
  - **Remove**: No padding (`uk-padding-remove`)

**Preserve Color** (Boolean, Default: false)
- Only applies to Primary and Secondary styles
- Prevents automatic inverse styling
- Useful when nesting components (like cards) that need their own color schemes
- Adds `uk-preserve-color` class

#### Child Component

**Child Component** (Optional, Reference)
- Single component reference
- Supports: Accordion, Article, Card, Cover, Custom HTML, Grid, Image Hotspot, Product, Slider, Slideshow
- Useful for creating tiles with cards or other structured content

## UI Kit Tile Styles

Understanding the different tile styles:

| Style | Background | Text Color | Use Case |
|-------|------------|------------|----------|
| Default | Light gray | Dark | General content blocks |
| Muted | Medium gray | Dark | Subtle differentiation |
| Primary | Brand primary | Light (inverse) | Important sections, CTAs |
| Secondary | Brand secondary | Light (inverse) | Alternative highlights |

## Common Use Cases

### Simple Content Tile

```json
{
  "title": "Welcome",
  "content": {
    "json": {
      "nodeType": "document",
      "content": [
        {
          "nodeType": "paragraph",
          "content": [
            {
              "nodeType": "text",
              "value": "Lorem ipsum dolor sit amet, consectetur adipiscing elit."
            }
          ]
        }
      ]
    }
  },
  "style": "Default",
  "padding": "Default"
}
```

**Generated HTML:**
```html
<div class="uk-tile uk-tile-default">
  <h3 class="uk-tile-title">Welcome</h3>
  <div>
    <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit.</p>
  </div>
</div>
```

### Tile with Card (Preserve Color)

```json
{
  "title": "Featured Product",
  "style": "Primary",
  "padding": "Large",
  "preserveColor": true,
  "childComponent": {
    "sys": { "id": "card-123" },
    "__typename": "Card"
  }
}
```

**Generated HTML:**
```html
<div class="uk-tile uk-tile-primary uk-padding-large uk-preserve-color">
  <h3 class="uk-tile-title">Featured Product</h3>
  <!-- Card component rendered here -->
</div>
```

### Compact Tile

```json
{
  "htmlContent": "<p class=\"uk-text-center\">Quick announcement</p>",
  "style": "Muted",
  "padding": "Small"
}
```

**Generated HTML:**
```html
<div class="uk-tile uk-tile-muted uk-padding-small">
  <div>
    <p class="uk-text-center">Quick announcement</p>
  </div>
</div>
```

## Integration

The Tile component integrates with:
- **Grid Component**: Tiles work well within grid layouts
- **Section Component**: Can be added to sections
- **Card Component**: Commonly nested within tiles using preserve color
- **All Component Types**: Can contain any supported child component

## Best Practices

1. **Preserve Color**: Always enable `preserveColor` when nesting cards or other styled components within Primary/Secondary tiles
2. **Padding Control**: Use `Large` padding for hero sections, `Small` for compact layouts, `Remove` when nesting full-width components
3. **Style Selection**: 
   - Use `Default` or `Muted` for most content
   - Reserve `Primary` and `Secondary` for important sections or CTAs
4. **Content Choice**: Use rich text for simple formatted content, HTML content for complex layouts
5. **Accessibility**: Ensure proper heading hierarchy when using titles
6. **Contrast**: Test text readability on Primary/Secondary backgrounds

## Example Layouts

### Hero Section with Tile

```json
{
  "title": "Welcome to Our Site",
  "content": {
    "json": {
      "nodeType": "document",
      "content": [
        {
          "nodeType": "paragraph",
          "content": [
            {
              "nodeType": "text",
              "value": "Discover amazing products and services."
            }
          ]
        }
      ]
    }
  },
  "style": "Primary",
  "padding": "Large"
}
```

### Grid of Tiles with Cards

Create a Grid component with multiple Tile items, each containing a Card:

```json
{
  "items": [
    {
      "sys": { "id": "tile-1" },
      "__typename": "Tile",
      "style": "Primary",
      "preserveColor": true,
      "childComponent": { "sys": { "id": "card-1" }, "__typename": "Card" }
    },
    {
      "sys": { "id": "tile-2" },
      "__typename": "Tile",
      "style": "Secondary",
      "preserveColor": true,
      "childComponent": { "sys": { "id": "card-2" }, "__typename": "Card" }
    }
  ],
  "widthMedium": "1-2",
  "gapSize": "Collapse"
}
```

## Troubleshooting

### Inverse Styling on Nested Cards

**Issue**: Cards inside Primary/Secondary tiles have inverted colors

**Solution**: Set `preserveColor` to `true` on the tile

### Padding Not Applying

**Issue**: Custom padding doesn't appear

**Solution**: 
- Verify the padding value is set correctly
- Check that no conflicting CSS is overriding the padding
- Ensure UI Kit CSS is loaded

### Child Component Not Rendering

**Issue**: Referenced child component doesn't appear

**Solution**:
- Verify the child component exists in Contentful
- Check that the component type is supported
- Ensure the component file exists in `/src/components/`
- Check browser console for import errors

## Related Components

- [Card Component](./card-usage.md) - Commonly nested within tiles
- [Grid Component](./grid-usage.md) - Container for tile layouts
- [Article Component](./article-usage.md) - Alternative content block

## UI Kit Documentation

- [UI Kit Tile](https://getuikit.com/docs/tile)
- [UI Kit Padding](https://getuikit.com/docs/padding)
- [UI Kit Inverse](https://getuikit.com/docs/inverse)
