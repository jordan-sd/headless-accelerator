# Product Component Usage

## Overview

The Product component creates detailed product displays by integrating Contentful content management with Shopify e-commerce data. It features image galleries, product details, variant selection, and cart functionality with a responsive UI Kit-based layout.

## Contentful Setup

The product component expects a `product` content type in Contentful that references Shopify products. If it doesn't exist, you can create it using a migration similar to other components.

## Features

- **Shopify Integration**: Fetches live product data from Shopify
- **Image Gallery**: Interactive product image slider with thumbnails
- **Variant Selection**: Dynamic product option selection
- **Responsive Design**: Mobile-optimized layout with UI Kit grid
- **Cart Integration**: Add to cart functionality
- **SEO Optimization**: Dynamic breadcrumb and title updates
- **Lightbox Gallery**: Full-screen image viewing

## Content Structure

### Contentful Fields

```json
{
  "title": "Product Display",
  "shopifyProduct": "gid://shopify/Product/1234567890"
}
```

### Shopify Product Data

The component fetches comprehensive product data from Shopify:

```json
{
  "id": "gid://shopify/Product/1234567890",
  "title": "Premium Widget",
  "vendor": "WidgetCorp",
  "description": "The ultimate widget for all your needs...",
  "priceRange": {
    "minVariantPrice": {
      "amount": "29.99",
      "currencyCode": "USD"
    }
  },
  "images": [
    {
      "url": "https://cdn.shopify.com/s/files/1/image1.jpg",
      "altText": "Product main view"
    }
  ],
  "variants": [
    {
      "id": "gid://shopify/ProductVariant/123",
      "title": "Small / Red",
      "price": { "amount": "29.99", "currencyCode": "USD" },
      "availableForSale": true
    }
  ]
}
```

## Generated HTML Structure

```html
<div uk-grid="true">
  <!-- Product Media (3/5 width on medium+ screens) -->
  <div id="product_media" class="uk-width-3-5@m uk-section">
    <!-- Main Image Gallery -->
    <ul id="image_gallery" class="uk-switcher uk-margin uk-visible@m" uk-lightbox>
      <li class="uk-cover-container">
        <canvas width="1200" height="1200"></canvas>
        <img src="product-image.jpg" alt="Product Image" loading="lazy" uk-cover>
        <a class="uk-position-cover" href="product-image.jpg">
          <!-- Zoom icon -->
        </a>
      </li>
    </ul>
    
    <!-- Thumbnail Slider -->
    <div class="slider-wrapper">
      <div id="thumbnail_slider">
        <div class="uk-position-relative">
          <div class="uk-slider-container">
            <ul id="product_thumbnails" class="uk-slider-items uk-child-width-1-6@m uk-grid-small">
              <li>
                <a href="#">
                  <div class="uk-cover-container">
                    <canvas width="600" height="600"></canvas>
                    <img src="thumbnail.jpg" alt="Thumbnail" uk-cover>
                  </div>
                </a>
              </li>
            </ul>
          </div>
          <!-- Navigation arrows -->
        </div>
      </div>
    </div>
  </div>
  
  <!-- Product Details (2/5 width on medium+ screens) -->
  <div id="product_details" class="uk-width-2-5@m uk-section uk-background-default">
    <p id="product_vendor" class="uk-text-muted uk-text-uppercase uk-margin-small-bottom">WidgetCorp</p>
    <h1 id="product_title" class="uk-margin-remove">Premium Widget</h1>
    <p id="product_price" class="uk-text-large">$29.99</p>
    <div id="product_description">
      <p>The ultimate widget for all your needs...</p>
    </div>
    <div id="product_options" class="uk-margin-top">
      <!-- Dynamic variant selectors -->
    </div>
    <div id="button_wrapper" class="uk-margin-medium-bottom uk-margin-medium-top uk-grid-small" uk-grid>
      <div class="uk-width-1-1">
        <button id="add_to_cart" class="uk-button uk-button-primary uk-width-1-1" type="button">Add to Cart</button>
      </div>
    </div>
  </div>
</div>
```

## Image Gallery Features

### Main Gallery
- Full-screen lightbox viewing
- Responsive aspect ratios
- Lazy loading optimization
- Zoom indicators
- Touch/swipe support

### Thumbnail Navigation
- Finite slider with navigation arrows
- Grid-based thumbnail layout
- Active state indicators
- Responsive sizing (1/6 width on medium+ screens)

### Image Metadata
Images can include variant-specific metadata in their alt text:
```
"Main Product View - Color: Red, Size: Large"
```

## Product Options & Variants

The component dynamically generates variant selectors based on Shopify product options:

### Single Option Products
```html
<select class="uk-select" name="variant">
  <option value="variant-id-1">Small - $29.99</option>
  <option value="variant-id-2">Medium - $34.99</option>
  <option value="variant-id-3">Large - $39.99</option>
</select>
```

### Multiple Option Products
```html
<div class="product-options">
  <div class="uk-margin">
    <label class="uk-form-label">Size</label>
    <select class="uk-select" name="size">
      <option value="small">Small</option>
      <option value="medium">Medium</option>
      <option value="large">Large</option>
    </select>
  </div>
  <div class="uk-margin">
    <label class="uk-form-label">Color</label>
    <select class="uk-select" name="color">
      <option value="red">Red</option>
      <option value="blue">Blue</option>
      <option value="green">Green</option>
    </select>
  </div>
</div>
```

## Usage Examples

### Basic Product Display
```json
{
  "title": "Featured Product",
  "shopifyProduct": "gid://shopify/Product/1234567890"
}
```

### Product Collection Page
Multiple product components can be used together:
```html
<div class="uk-grid-match uk-child-width-1-3@m" uk-grid>
  <!-- Multiple product components -->
</div>
```

### Related Products Section
```json
{
  "title": "You May Also Like",
  "shopifyProduct": "gid://shopify/Product/0987654321"
}
```

## Cart Integration

The component integrates with Shopify's cart system:

### Add to Cart Functionality
- Validates variant selection
- Handles quantity input
- Provides user feedback
- Updates cart state

### Cart Management
The component works with the overall cart system for:
- Adding products
- Updating quantities
- Managing cart state
- Checkout processes

## Performance Optimizations

### Image Loading
- Lazy loading for all images
- Dynamic canvas sizing for aspect ratios
- Progressive image enhancement
- Optimized thumbnail sizes

### Data Fetching
- GraphQL queries for efficient data loading
- Cached product data
- Minimal API calls

### UI Components
- Conditional rendering based on data availability
- Progressive enhancement
- Responsive breakpoints

## SEO & Navigation

### Breadcrumb Updates
The component automatically updates page breadcrumbs:
```javascript
if (document.querySelector('.uk-breadcrumb li span')) {
    document.querySelector('.uk-breadcrumb li span').innerHTML = product.title;
}
```

### Meta Information
- Dynamic page titles
- Product-specific meta descriptions
- Structured data for rich snippets

## Responsive Design

### Mobile Layout (< 768px)
- Single column layout
- Touch-optimized image gallery
- Simplified navigation
- Full-width buttons

### Tablet Layout (768px - 1199px)
- Two-column layout
- Responsive image sizing
- Adapted thumbnail grid

### Desktop Layout (1200px+)
- Full feature set
- Large image gallery
- Multiple thumbnail rows
- Enhanced navigation

## Customization

### Styling Override
```scss
#product_details {
  // Custom product details styling
  
  #product_title {
    // Custom title styling
  }
  
  #product_price {
    // Custom price styling
  }
}

#product_media {
  // Custom media gallery styling
  
  .uk-slider-items {
    // Custom thumbnail styling
  }
}
```

### Adding Custom Elements
The component can be extended to include:
- Review systems
- Wishlist functionality
- Social sharing
- Product comparisons
- Related products

## Dependencies

- **UI Kit**: Slider, lightbox, grid components
- **Shopify Storefront API**: Product data fetching
- **product-details.js**: Product option handling
- **GraphQL**: Efficient data queries

## Integration

The product component automatically integrates with:
- Shopify Storefront API
- Contentful Live Preview
- Page template system
- UI Kit responsive utilities
- Cart management systems
- SEO optimization tools

## Best Practices

1. **Image Quality**: Use high-resolution product images
2. **Alt Text**: Include descriptive alt text for accessibility
3. **Variant Management**: Organize product options logically
4. **Performance**: Optimize images for web delivery
5. **Mobile Experience**: Test thoroughly on mobile devices
6. **Inventory Management**: Keep Shopify inventory up to date

This component provides a complete e-commerce product display solution that seamlessly integrates content management with e-commerce functionality.
