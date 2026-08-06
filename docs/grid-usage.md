# Grid Component Usage

## Overview

The Grid component creates responsive grid layouts using UI Kit's grid system. It allows content creators to arrange other components (cards, articles, covers, etc.) in flexible, responsive grid patterns with full control over column widths at different breakpoints.

## Features

- **Responsive Layouts**: Configure different column widths for each UI Kit breakpoint
- **Flexible Content**: Support for all component types including nested grids
- **Gap Control**: Choose from multiple gap sizes (small, medium, large, collapse)
- **Grid Modifiers**: Match height, dividers, and text alignment
- **Nested Grids**: Create complex layouts by nesting grids within grids

## Contentful Setup

### Migration

Run the migration to create the Grid content type:

```bash
npx contentful-migration --space-id YOUR_SPACE_ID --access-token YOUR_ACCESS_TOKEN contentful-migrations/15_grid.js
```

Update sections to support Grid components:

```bash
npx contentful-migration --space-id YOUR_SPACE_ID --access-token YOUR_ACCESS_TOKEN contentful-migrations/16_update_section_components.js
```

### Content Type Fields

#### Basic Fields

**Title** (Optional)
- Grid heading displayed above the grid
- Uses `uk-heading-small` styling

**Items** (Required)
- Array of component references
- Supports: Accordion, Article, Card, Cover, Custom HTML, Grid, Image Hotspot, Product, Slider, Slideshow
- Minimum 1 item required

#### Layout Configuration

**Gap Size** (Optional, Default: "Default")
- Controls spacing between grid items
- Options: Default, Small, Medium, Large, Collapse
- Maps to UI Kit classes: `uk-grid-small`, `uk-grid-medium`, `uk-grid-large`, `uk-grid-collapse`

**Width Fields** (All Optional)
- Configure column widths for different screen sizes
- Each breakpoint has its own field:
  - **Width (All Screens)**: Base width for all sizes
  - **Width @s (640px+)**: Small screens and up
  - **Width @m (960px+)**: Medium screens and up
  - **Width @l (1200px+)**: Large screens and up
  - **Width @xl (1600px+)**: Extra large screens and up

**Available Width Values:**
- `1-1`: Full width (100%)
- `1-2`: Half width (50%)
- `1-3`: One third (33.33%)
- `2-3`: Two thirds (66.66%)
- `1-4`: One quarter (25%)
- `3-4`: Three quarters (75%)
- `1-5`: One fifth (20%)
- `2-5`: Two fifths (40%)
- `3-5`: Three fifths (60%)
- `4-5`: Four fifths (80%)
- `1-6`: One sixth (16.66%)
- `5-6`: Five sixths (83.33%)
- `auto`: Width based on content
- `expand`: Fill remaining space

#### Grid Modifiers

**Match Height** (Boolean, Default: false)
- Makes all grid items the same height
- Applies `uk-grid-match` class

**Divider** (Boolean, Default: false)
- Adds dividing lines between grid items
- Applies `uk-grid-divider` class

**Text Align** (Optional)
- Options: Left, Center, Right
- Applies `uk-text-{align}` class to grid container

## UI Kit Breakpoints

Understanding UI Kit's responsive breakpoints:

| Breakpoint | Suffix | Min Width | Description |
|------------|--------|-----------|-------------|
| Default | (none) | 0px | All screen sizes |
| Small | @s | 640px | Phones (landscape) and up |
| Medium | @m | 960px | Tablets and up |
| Large | @l | 1200px | Desktops and up |
| Extra Large | @xl | 1600px | Large desktops |

## Common Layout Patterns

### Two-Column Layout

**Mobile-first approach:**
- Width (All Screens): `1-1` (stacked on mobile)
- Width @m (960px+): `1-2` (2 columns on tablets+)

### Three-Column Layout

**Responsive 3-column:**
- Width (All Screens): `1-1` (stacked on mobile)
- Width @s (640px+): `1-2` (2 columns on small screens)
- Width @m (960px+): `1-3` (3 columns on medium+)

### Four-Column Layout

**Progressive enhancement:**
- Width (All Screens): `1-2` (2 columns on mobile)
- Width @s (640px+): `1-2` (2 columns on small)
- Width @m (960px+): `1-4` (4 columns on medium+)

### Asymmetric Layout (Sidebar + Content)

**Create two grid items:**
- Item 1 width: `1-3@m` (sidebar - 33% on medium+)
- Item 2 width: `2-3@m` (content - 66% on medium+)

Note: For asymmetric layouts, use individual item widths rather than child-width classes.

## Example Configurations

### Basic Card Grid

```json
{
  "title": "Featured Products",
  "items": [
    { "sys": { "id": "card-1" }, "__typename": "Card" },
    { "sys": { "id": "card-2" }, "__typename": "Card" },
    { "sys": { "id": "card-3" }, "__typename": "Card" }
  ],
  "gapSize": "Medium",
  "widthDefault": "1-1",
  "widthMedium": "1-3",
  "matchHeight": true,
  "textAlign": "Center"
}
```

**Generated HTML:**
```html
<div>
  <h2 class="uk-heading-small">Featured Products</h2>
  <div class="uk-grid-medium uk-child-width-1-1 uk-child-width-1-3@m uk-grid-match uk-text-center" uk-grid>
    <div><!-- Card 1 --></div>
    <div><!-- Card 2 --></div>
    <div><!-- Card 3 --></div>
  </div>
</div>
```

### Mixed Component Grid

```json
{
  "items": [
    { "sys": { "id": "article-1" }, "__typename": "Article" },
    { "sys": { "id": "card-1" }, "__typename": "Card" },
    { "sys": { "id": "cover-1" }, "__typename": "Cover" }
  ],
  "gapSize": "Large",
  "widthSmall": "1-2",
  "widthLarge": "1-3"
}
```

### Nested Grid Example

```json
{
  "title": "Complex Layout",
  "items": [
    { "sys": { "id": "grid-inner" }, "__typename": "Grid" },
    { "sys": { "id": "article-1" }, "__typename": "Article" }
  ],
  "widthMedium": "1-2"
}
```

This creates a 2-column layout where the first column contains another grid.

## Integration

The Grid component integrates with:
- **Contentful Live Preview**: Real-time updates in preview mode
- **Page Template System**: Automatically rendered within sections
- **All Component Types**: Works with any existing component
- **UI Kit JavaScript**: Grid functionality initialized automatically

## Best Practices

1. **Mobile-First Design**: Start with full-width (`1-1`) for mobile, then add breakpoint-specific widths
2. **Match Height**: Enable for card grids to maintain visual consistency
3. **Gap Sizing**: Use `Medium` for most layouts, `Small` for compact designs, `Large` for spacious layouts
4. **Nested Grids**: Use sparingly for complex layouts; keep nesting to 2 levels maximum
5. **Performance**: Limit grid items to 12-20 components for optimal performance
6. **Accessibility**: Ensure grid items have proper heading hierarchy and semantic structure

## Troubleshooting

### Grid Items Not Aligning

**Issue**: Items don't align properly at certain breakpoints

**Solution**: Check that width classes are set for the appropriate breakpoints. Remember that width classes cascade - if you set `widthMedium` but not `widthSmall`, small screens will use the default width.

### Match Height Not Working

**Issue**: Grid items have different heights

**Solution**: 
- Ensure `matchHeight` is set to `true`
- Verify that UI Kit JavaScript is loaded
- Check that child components don't have fixed heights that override the match-height behavior

### Nested Grid Layout Issues

**Issue**: Nested grids break the layout

**Solution**:
- Ensure the outer grid has appropriate width classes
- Inner grids should have their own width configuration
- Avoid more than 2 levels of nesting

## Related Components

- [Card Component](./card-usage.md) - Commonly used within grids
- [Article Component](./article-usage.md) - Works well in grid layouts
- [Section Component](./component-abstract-usage.md) - Container for grid components

## UI Kit Documentation

- [UI Kit Grid](https://getuikit.com/docs/grid)
- [UI Kit Width](https://getuikit.com/docs/width)
