# Article Component Usage

## Overview

The Article component creates semantic article content using UI Kit's article styling. It supports multiple content formats including markdown, rich text, and raw HTML, making it versatile for various content publishing needs.

## Contentful Setup

The article component expects an existing `article` content type in Contentful. If it doesn't exist, you can create it using the migration:

```bash
npx contentful-migration --space-id YOUR_SPACE_ID --access-token YOUR_ACCESS_TOKEN contentful-migrations/01_article.js
```

## Features

- **Multiple Content Formats**: Supports markdown, rich text, and raw HTML
- **Author Attribution**: Optional author field with meta styling
- **Lead Text**: Featured lead paragraph with prominent styling
- **Semantic HTML**: Uses proper `<article>` element for SEO and accessibility
- **UI Kit Integration**: Utilizes UI Kit article and text classes

## Content Structure

### Contentful Fields

```json
{
  "title": "Article Title",
  "author": "John Doe",
  "leadText": "This is the lead paragraph that introduces the article content.",
  "markdown": "## Heading\n\nMarkdown content here...",
  "richText": {
    "json": {
      "nodeType": "document",
      "content": [...]
    }
  },
  "rawHtml": "<div><p>Custom HTML content</p></div>"
}
```

### Generated HTML Output

```html
<article class="uk-article" id="article-id">
  <h1>Article Title</h1>
  <p class="uk-article-meta">Author: John Doe</p>
  <p class="uk-text-lead">This is the lead paragraph that introduces the article content.</p>
  
  <!-- Markdown content (parsed) -->
  <div>
    <h2>Heading</h2>
    <p>Markdown content here...</p>
  </div>
  
  <!-- Rich text content -->
  <div>
    <p>Rich text content rendered from Contentful...</p>
  </div>
  
  <!-- Raw HTML content -->
  <div>
    <div><p>Custom HTML content</p></div>
  </div>
</article>
```

## Content Format Priority

The component renders content in the following order:
1. **Title** (if provided)
2. **Author** (if provided) - styled with `uk-article-meta`
3. **Lead Text** (if provided) - styled with `uk-text-lead`
4. **Markdown Content** (if provided) - parsed using marked.js
5. **Rich Text Content** (if provided) - rendered from Contentful rich text
6. **Raw HTML Content** (if provided) - inserted directly

## Usage Examples

### Basic Article
```json
{
  "title": "Getting Started with Our Platform",
  "author": "Jane Smith",
  "leadText": "Learn how to quickly get up and running with our powerful platform.",
  "richText": {
    "json": {
      "nodeType": "document",
      "content": [
        {
          "nodeType": "paragraph",
          "content": [
            {
              "nodeType": "text",
              "value": "Welcome to our comprehensive guide..."
            }
          ]
        }
      ]
    }
  }
}
```

### Markdown Article
```json
{
  "title": "Technical Documentation",
  "markdown": "## Installation\n\n```bash\nnpm install package-name\n```\n\n## Usage\n\nHere's how to use it..."
}
```

### Custom HTML Article
```json
{
  "title": "Interactive Content",
  "rawHtml": "<div class='custom-widget'><iframe src='...'></iframe></div>"
}
```

## Styling

The component uses UI Kit classes:
- `.uk-article` - Main article container
- `.uk-article-meta` - Author and metadata styling
- `.uk-text-lead` - Lead paragraph styling

### Custom Styling

You can extend the styling in your CSS:

```scss
.uk-article {
  // Custom article styles
  
  .uk-article-meta {
    // Custom meta styles
  }
  
  .uk-text-lead {
    // Custom lead text styles
  }
}
```

## Best Practices

1. **Content Hierarchy**: Use lead text for article introductions
2. **Author Attribution**: Include author information for credibility
3. **Content Format**: Choose the most appropriate content format:
   - Use **Rich Text** for content editors
   - Use **Markdown** for technical documentation
   - Use **Raw HTML** for custom widgets or complex layouts
4. **SEO**: Include descriptive titles and lead text for better search visibility
5. **Accessibility**: The semantic `<article>` element improves screen reader navigation

## Integration

The article component automatically integrates with:
- Contentful Live Preview
- Page template system
- UI Kit responsive utilities
- SEO meta tags (when title is provided)

## Dependencies

- **marked.js**: For markdown parsing
- **@contentful/rich-text-html-renderer**: For rich text rendering
- **UI Kit**: For styling and responsive utilities
