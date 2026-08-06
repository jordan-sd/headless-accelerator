# Accordion Component Usage Examples

## Basic Accordion Example

Here's how the accordion component would be structured in Contentful and rendered on the frontend:

### Contentful Content Structure

**Accordion Entry:**
```json
{
  "title": "Frequently Asked Questions",
  "items": [
    {
      "title": "What is this service?",
      "content": {
        "json": {
          "nodeType": "document",
          "content": [
            {
              "nodeType": "paragraph",
              "content": [
                {
                  "nodeType": "text",
                  "value": "This is a comprehensive service that helps you..."
                }
              ]
            }
          ]
        }
      },
      "openByDefault": true
    },
    {
      "title": "How do I get started?",
      "content": {
        "json": {
          "nodeType": "document",
          "content": [
            {
              "nodeType": "paragraph",
              "content": [
                {
                  "nodeType": "text",
                  "value": "Getting started is easy! Simply follow these steps..."
                }
              ]
            }
          ]
        }
      },
      "openByDefault": false
    }
  ],
  "allowMultiple": false,
  "collapsible": true,
  "animation": true,
  "duration": 200
}
```

### Generated HTML Output

```html
<div id="accordion-id">
  <h2 class="uk-accordion-heading">Frequently Asked Questions</h2>
  <ul uk-accordion>
    <li class="uk-open">
      <a class="uk-accordion-title" href="#">What is this service?</a>
      <div class="uk-accordion-content">
        <div>
          <p>This is a comprehensive service that helps you...</p>
        </div>
      </div>
    </li>
    <li>
      <a class="uk-accordion-title" href="#">How do I get started?</a>
      <div class="uk-accordion-content">
        <div>
          <p>Getting started is easy! Simply follow these steps...</p>
        </div>
      </div>
    </li>
  </ul>
</div>
```

## Advanced Configuration Examples

### Multiple Open Items
```json
{
  "title": "Product Features",
  "allowMultiple": true,
  "collapsible": true,
  "items": [...]
}
```

### No Animation
```json
{
  "title": "Quick Reference",
  "animation": false,
  "items": [...]
}
```

### Custom Duration
```json
{
  "title": "Slow Reveal",
  "duration": 500,
  "items": [...]
}
```

### Always One Open (Non-collapsible)
```json
{
  "title": "Navigation Menu",
  "collapsible": false,
  "items": [...]
}
```

## Component Integration

The accordion component automatically integrates with the existing page template system. Simply:

1. Create accordion and accordion item content in Contentful
2. Add the accordion entry to a page section's components collection
3. The page template will automatically load and render the accordion

The component follows the same patterns as other components in the system:
- Extends `ComponentAbstract`
- Uses the GraphQL data fetching pattern
- Follows UI Kit conventions
- Supports Contentful Live Preview
