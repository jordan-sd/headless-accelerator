# Custom HTML Component Usage

## Overview

The Custom HTML component allows content editors to insert raw HTML content directly into pages. It includes script execution capabilities, making it suitable for embedding widgets, custom functionality, and third-party integrations.

## Contentful Setup

The custom HTML component expects a `customHtml` content type in Contentful. Create it using the migration:

```bash
npx contentful-migration --space-id YOUR_SPACE_ID --access-token YOUR_ACCESS_TOKEN contentful-migrations/28_customHtml.js
```

## Features

- **Raw HTML Support**: Insert any HTML content directly
- **Script Execution**: Automatic execution of embedded JavaScript
- **External Scripts**: Support for external script loading
- **Flexible Content**: Widgets, forms, analytics, and custom functionality
- **Content Editor Friendly**: Simple interface for non-technical users

## Content Structure

### Contentful Fields

```json
{
  "title": "Custom Widget",
  "html": "<div class='custom-widget'><h3>Contact Form</h3><form><input type='email' placeholder='Email'><button>Subscribe</button></form><script>console.log('Form loaded');</script></div>"
}
```

### Generated HTML Output

```html
<div id="customhtml-id">
  <div>
    <div class="custom-widget">
      <h3>Contact Form</h3>
      <form>
        <input type="email" placeholder="Email">
        <button>Subscribe</button>
      </form>
    </div>
  </div>
</div>
```

## Script Handling

The component intelligently handles JavaScript:

### External Scripts
Scripts with `src` attributes are moved to the document head:
```html
<script src="https://example.com/widget.js"></script>
```

### Inline Scripts
Inline scripts are executed immediately:
```html
<script>
  console.log('This runs immediately');
  // Custom functionality here
</script>
```

## Usage Examples

### Newsletter Signup Widget
```json
{
  "title": "Newsletter Signup",
  "html": "<div class='newsletter-widget uk-card uk-card-primary uk-card-body'><h4>Stay Updated</h4><form id='newsletter-form'><div class='uk-margin'><input class='uk-input' type='email' placeholder='Enter your email' required></div><button class='uk-button uk-button-secondary' type='submit'>Subscribe</button></form><script>document.getElementById('newsletter-form').addEventListener('submit', function(e) { e.preventDefault(); alert('Thank you for subscribing!'); });</script></div>"
}
```

### Analytics Tracking
```json
{
  "title": "Analytics Code",
  "html": "<script async src='https://www.googletagmanager.com/gtag/js?id=GA_TRACKING_ID'></script><script>window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', 'GA_TRACKING_ID');</script>"
}
```

### Interactive Map
```json
{
  "title": "Office Location",
  "html": "<div id='map-container' style='height: 400px;'></div><script src='https://maps.googleapis.com/maps/api/js?key=YOUR_KEY'></script><script>function initMap() { const map = new google.maps.Map(document.getElementById('map-container'), { zoom: 15, center: { lat: 40.7128, lng: -74.0060 } }); }</script>"
}
```

### Social Media Embed
```json
{
  "title": "Twitter Feed",
  "html": "<div class='twitter-container'><a class='twitter-timeline' data-height='400' href='https://twitter.com/username'>Tweets by @username</a><script async src='https://platform.twitter.com/widgets.js'></script></div>"
}
```

### Custom Form
```json
{
  "title": "Contact Form",
  "html": "<form class='uk-form-stacked' action='/contact' method='post'><div class='uk-margin'><label class='uk-form-label'>Name</label><input class='uk-input' type='text' name='name' required></div><div class='uk-margin'><label class='uk-form-label'>Email</label><input class='uk-input' type='email' name='email' required></div><div class='uk-margin'><label class='uk-form-label'>Message</label><textarea class='uk-textarea' name='message' rows='5' required></textarea></div><button class='uk-button uk-button-primary' type='submit'>Send Message</button></form>"
}
```

### E-commerce Widget
```json
{
  "title": "Product Showcase",
  "html": "<div class='product-widget' data-product-id='123'></div><script src='https://ecommerce-platform.com/widgets/product.js'></script><script>new ProductWidget({ container: '.product-widget', productId: '123', theme: 'minimal' });</script>"
}
```

## Security Considerations

⚠️ **Important Security Notes:**

1. **Trusted Content Only**: Only allow trusted users to create Custom HTML components
2. **Input Validation**: Consider implementing content validation in your CMS workflow
3. **Script Review**: Review all JavaScript code before publishing
4. **CSP Headers**: Configure Content Security Policy headers appropriately
5. **Sandbox Options**: Consider sandboxing for untrusted content

### Safe HTML Examples
```html
<!-- Safe: Static content -->
<div class="announcement uk-alert uk-alert-primary">
  <p>Special offer ends soon!</p>
</div>

<!-- Safe: External embeds from trusted sources -->
<iframe src="https://www.youtube.com/embed/VIDEO_ID" frameborder="0"></iframe>

<!-- Caution: Interactive scripts -->
<script>
  // Ensure this is from a trusted source
  // and has been reviewed for security
</script>
```

## Best Practices

### Content Organization
```json
{
  "title": "Descriptive Title",
  "html": "<!-- Comment describing the widget --><div class='widget-container'>...</div>"
}
```

### UI Kit Integration
```html
<div class="uk-card uk-card-default uk-card-body">
  <h3 class="uk-card-title">Custom Content</h3>
  <!-- Your custom content here -->
</div>
```

### Responsive Design
```html
<div class="uk-container">
  <div class="uk-grid-match" uk-grid>
    <div class="uk-width-1-2@m">
      <!-- Content adapts to UI Kit grid -->
    </div>
  </div>
</div>
```

### Error Handling
```html
<script>
try {
  // Your custom code
} catch (error) {
  console.error('Widget error:', error);
  // Graceful fallback
}
</script>
```

## Common Use Cases

1. **Marketing Widgets**: Newsletter signups, promotional banners
2. **Analytics**: Tracking codes, conversion pixels
3. **Social Media**: Embedded feeds, share buttons
4. **E-commerce**: Product widgets, shopping carts
5. **Interactive Content**: Calculators, quizzes, games
6. **Third-party Services**: Maps, booking systems, chat widgets
7. **Custom Forms**: Contact forms, surveys, feedback forms

## Troubleshooting

### Scripts Not Executing
- Check browser console for errors
- Ensure external scripts are accessible
- Verify script syntax

### Styling Issues
- Include necessary CSS
- Check for CSS conflicts
- Use UI Kit classes for consistency

### Performance Issues
- Minimize external script dependencies
- Use async/defer for non-critical scripts
- Optimize images and media

## Integration

The Custom HTML component automatically integrates with:
- Contentful Live Preview (with limitations for security)
- Page template system
- UI Kit styling and responsive utilities
- SEO meta tags (when title is provided)

## Limitations

1. **Security Restrictions**: Some environments may restrict script execution
2. **Live Preview**: Scripts may not execute in preview mode
3. **Performance**: External scripts can impact page load times
4. **Maintenance**: Custom code requires ongoing maintenance

Use the Custom HTML component judiciously and always prioritize security and performance when implementing custom functionality.
