# Contentful GraphQL Patterns

This document outlines important GraphQL query patterns to follow when working with Contentful in this project.

## Collection Fields (Arrays of Content Types)

When querying for reference fields that can contain multiple entries of another content type, always use the collection structure:

### ✅ Correct Pattern
```graphql
query($entryId: String!) {
    contentTypeName(id: $entryId, preview: false) {
        # Other fields...
        
        # Collection field - always use this structure
        collectionFieldNameCollection {
            items {
                # Fields from the referenced content type
                title
                field1
                field2
                sys {
                    id
                }
            }
        }
    }
}
```

### ❌ Incorrect Pattern
```graphql
# Don't query collection fields directly like this:
collectionFieldName {
    title
    field1
}
```

## Examples in This Project

### Image Hotspot Component
- Main content type: `imageHotspot`
- References multiple: `hotspot` entries
- Query pattern:
```graphql
imageHotspot(id: $entryId, preview: false) {
    title
    image { ... }
    hotspotsCollection {
        items {
            title
            positionX
            positionY
            # ... other hotspot fields
        }
    }
}
```

### Slider Component
- Main content type: `slider`
- References multiple: `sliderItem` entries
- Query pattern:
```graphql
slider(id: $entryId, preview: false) {
    title
    slideWidth
    autoplay
    # ... other slider settings
    slidesCollection {
        items {
            title
            content { json }
            image { ... }
            # ... other slide fields
        }
    }
}
```

### Slideshow Component
- Main content type: `slideshow`
- References multiple: `slideshowSlide` entries
- Query pattern:
```graphql
slideshow(id: $entryId, preview: false) {
    title
    animation
    autoplay
    ratio
    # ... other slideshow settings
    slidesCollection {
        items {
            title
            content { json }
            backgroundImage { ... }
            backgroundVideo { ... }
            contentPosition
            kenBurnsEffect
            # ... other slide fields
        }
    }
}
```

## Why This Pattern?

1. **Contentful's GraphQL Schema**: Collection fields are automatically suffixed with "Collection" and contain an `items` array
2. **Consistency**: All multi-reference fields follow this pattern
3. **Metadata Access**: The collection wrapper provides access to metadata like `total` count if needed
4. **Future-Proofing**: Allows for pagination and filtering options

## Notes for Development

- Always append "Collection" to the field name when querying multiple references
- Access the actual data through the `items` array
- Include `sys { id }` for referenced entries when you need unique identifiers
- Test GraphQL queries in Contentful's GraphQL playground first to verify the correct structure
