# Component Abstract - Base Component Class

## Overview

The `ComponentAbstract` class serves as the base class for all components in the headless accelerator. It provides common functionality, validation methods, and establishes the standard patterns that all components follow.

## Purpose

This abstract class:
- Defines the common interface for all components
- Provides field validation utilities
- Establishes naming conventions
- Ensures consistent component behavior
- Simplifies component development
- Provides built-in **Contentful Live Preview and Inspector Mode** support via `subscribeToLiveUpdates()`, `rerenderInPlace()`, and `applyLivePreviewProps()`

## Class Structure

```javascript
export default class ComponentAbstract {
    constructor(contentType, entryId) {
        this.templateId = contentType;
        this.entryId = entryId;
        this.fieldData = null;
    }

    type() {
        return this.constructor.name;
    }

    validateFieldData(field, type) {
        // Validation logic
    }

    generateFrontEndComponent() {
        return this;
    }
}
```

## Constructor Parameters

### contentType
- **Type**: String
- **Description**: The Contentful content type name (e.g., 'article', 'card', 'product')
- **Usage**: Used in GraphQL queries to fetch data

### entryId
- **Type**: String
- **Description**: The unique Contentful entry ID
- **Usage**: Identifies specific content entry to fetch

## Core Methods

### type()
Returns the component class name for identification:
```javascript
type() {
    return this.constructor.name; // e.g., "Article", "Card", "Product"
}
```

### validateFieldData(field, type)
Validates field data based on specified type:

#### Parameters
- **field**: The field value to validate
- **type**: Validation type ('text', 'array', 'asset', or default)

#### Validation Types

##### 'text' Validation
```javascript
case 'text': {
    returnVal = typeof field !== 'undefined' && field !== null;
    break;
}
```
- Checks if field exists and is not null
- Used for: strings, text content, titles

##### 'array' Validation
```javascript
case 'array': {
    returnVal = typeof field !== 'undefined' && field !== null && field.length > 0;
    break;
}
```
- Checks if field exists, is not null, and has items
- Used for: collections, lists, multiple items

##### 'asset' Validation
```javascript
case 'asset': {
    if (typeof field !== 'undefined' && field !== null) {
        returnVal = typeof field.fields.file.url !== 'undefined' && field.fields.file.url !== null;
    }
    break;
}
```
- Checks if asset exists and has a valid file URL
- Used for: images, videos, documents, media files

##### Default Validation
```javascript
default: {
    returnVal = typeof field !== 'undefined' && field !== null;
}
```
- Basic existence check
- Used for: boolean fields, objects, other data types

### generateFrontEndComponent(liveData)
Abstract method that subclasses must implement. Accepts an optional `liveData` argument used by the live preview system to re-render the component without a network request:
```javascript
generateFrontEndComponent (liveData = null) {
    return this // Override in subclasses
}
```

### subscribeToLiveUpdates(data)
Registers a Contentful Live Preview subscription for this component. Call this once after the initial data fetch inside `generateFrontEndComponent`. When Contentful fires an update, the SDK calls `rerenderInPlace` automatically — no page refresh needed.

```javascript
this.subscribeToLiveUpdates(myComponentData)
```

> **Requires** `ContentfulLivePreview.init()` to have been called before any component renders. This is handled by `page.js` at the top of `renderContent()`.

### rerenderInPlace(updatedData)
Called automatically by the live preview subscription. Finds the component's DOM node by `this.entryId`, generates a fresh element using `updatedData`, and swaps it into the DOM without a page reload. You do not need to call this directly.

### applyLivePreviewProps(element, entryId, fieldId)
Applies Contentful **Inspector Mode** data attributes to a DOM element, enabling click-to-edit highlighting in the Contentful Live Preview sidebar.

#### Parameters
- **element**: The DOM element to tag (e.g. a title `<h1>`, content `<div>`, image `<img>`)
- **entryId**: The entry's `sys.id` (e.g. `data.sys.id`)
- **fieldId**: The Contentful field API name as a string (e.g. `'title'`, `'content'`, `'image'`)

```javascript
// Tag a title element
const titleElem = document.createElement('h1')
titleElem.innerHTML = data.title
this.applyLivePreviewProps(titleElem, data.sys.id, 'title')

// Tag an image — use the field ID as it appears in Contentful
const imgElem = document.createElement('img')
imgElem.src = data.image.url
this.applyLivePreviewProps(imgElem, data.sys.id, 'image')
```

> Call `applyLivePreviewProps()` on **every field element you render**. The `fieldId` string must match the field's API name in Contentful (check the content model's field list).
> Only tag top-level entry fields — nested referenced entries have their own `sys.id` and subscriptions.

## Usage in Subclasses

### Extending ComponentAbstract with Live Preview

Every component must follow this pattern to support Contentful Live Preview:

```javascript
import ComponentAbstract from './component-abstract'

export default class MyComponent extends ComponentAbstract {
  type () {
    return this.constructor.name
  }

  getData (contentType, entryId) {
    // ... GraphQL fetch
  }

  async generateFrontEndComponent (liveData = null) {
    let myData
    if (liveData) {
      // Live update path — use the patched data directly, no network call
      myData = liveData
    } else {
      // Initial load path — fetch from Contentful and subscribe
      const response = await this.getData(this.templateId, this.entryId)
      myData = response.data.myComponent
      this.subscribeToLiveUpdates(myData) // ← required for live updates
    }

    const element = document.createElement('div')
    element.id = myData.sys.id // ← required so rerenderInPlace can find the node

    // Tag each rendered field for inspector mode (click-to-edit)
    if (this.validateFieldData(myData.title, 'text')) {
      const titleElem = document.createElement('h1')
      titleElem.innerHTML = myData.title
      this.applyLivePreviewProps(titleElem, myData.sys.id, 'title') // ← inspector mode
      element.append(titleElem)
    }

    // ... build other fields the same way
    return element
  }
}
```

> **Key rules:**
> - Always accept `liveData = null` as a parameter
> - Only call `subscribeToLiveUpdates()` in the `else` (initial load) branch
> - Always set `element.id = data.sys.id` so in-place replacement works
> - Call `applyLivePreviewProps()` on every field element you render

### Common Patterns

#### Data Fetching
```javascript
getData(contentType, entryId) {
    return postData('/.netlify/functions/gqlrequest', {
        dataSource: 'contentful',
        query: `query($entryId: String!) {
            ${contentType}(id: $entryId, preview: false) {
                // field definitions
            }
        }`,
        variables: { entryId: entryId }
    }).then(response => response);
}
```

#### Field Validation Usage
```javascript
// Text field validation
if (this.validateFieldData(data.title, 'text')) {
    const titleElement = document.createElement('h1');
    titleElement.innerHTML = data.title;
    container.append(titleElement);
}

// Array field validation
if (this.validateFieldData(data.items, 'array')) {
    data.items.forEach(item => {
        // Process each item
    });
}

// Asset field validation
if (this.validateFieldData(data.image, 'asset')) {
    const img = document.createElement('img');
    img.src = data.image.fields.file.url;
    container.append(img);
}
```

#### Element Creation Pattern
```javascript
async generateFrontEndComponent() {
    const response = await this.getData(this.templateId, this.entryId);
    const data = response.data[this.templateId];
    
    const container = document.createElement('div');
    container.id = data.sys.id;
    container.className = 'component-class';
    
    // Add content based on available fields
    if (this.validateFieldData(data.title, 'text')) {
        // Add title
    }
    
    if (this.validateFieldData(data.content)) {
        // Add content
    }
    
    return container;
}
```

## Benefits of Inheritance

### Consistency
- All components follow the same patterns
- Predictable method signatures
- Standard validation approaches

### Maintainability
- Common functionality in one place
- Easy to update validation logic
- Consistent error handling

### Developer Experience
- Clear patterns to follow
- Built-in validation utilities
- Reduced boilerplate code

### Type Safety
- Consistent type checking
- Predictable field validation
- Reduced runtime errors

## Validation Examples

### Safe Content Rendering
```javascript
// Always validate before using field data
if (this.validateFieldData(article.title, 'text')) {
    titleElement.innerHTML = article.title;
} else {
    // Handle missing title gracefully
    titleElement.innerHTML = 'Untitled Article';
}
```

### Conditional Feature Rendering
```javascript
// Only render image gallery if images exist
if (this.validateFieldData(product.images, 'array')) {
    this.createImageGallery(product.images);
}

// Only render author if provided
if (this.validateFieldData(article.author, 'text')) {
    this.addAuthorInfo(article.author);
}
```

### Asset Handling
```javascript
// Safely handle media assets
if (this.validateFieldData(cover.media, 'asset')) {
    const mediaUrl = cover.media.fields.file.url;
    this.createMediaElement(mediaUrl);
}
```

## Best Practices

### Always Validate
Never assume field data exists without validation:
```javascript
// ❌ Dangerous - may cause errors
element.innerHTML = data.title;

// ✅ Safe - validates first
if (this.validateFieldData(data.title, 'text')) {
    element.innerHTML = data.title;
}
```

### Use Appropriate Types
Choose the correct validation type:
```javascript
this.validateFieldData(title, 'text')      // For strings
this.validateFieldData(items, 'array')     // For arrays
this.validateFieldData(image, 'asset')     // For Contentful assets
this.validateFieldData(enabled)            // For other types (default)
```

### Graceful Degradation
Handle missing content elegantly:
```javascript
if (this.validateFieldData(data.optional, 'text')) {
    // Render enhanced version
} else {
    // Render basic version or skip
}
```

## Integration with Page System

The abstract class integrates seamlessly with the page template system:

1. **Dynamic Loading**: Components are loaded dynamically based on `__typename`
2. **Consistent Interface**: All components expose the same methods
3. **Predictable Behavior**: Validation ensures consistent rendering
4. **Error Prevention**: Field validation prevents runtime errors

This foundation enables the robust, flexible component system that powers the headless accelerator.
