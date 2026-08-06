# headless-accelerator

## Overview
This headless accelerator is intended to be an unbiased, simple foundational scaffolding for composable PWA style web applications. Its inception came from exploring [Javascript-based frameworks](https://developer.mozilla.org/en-US/docs/Learn/Tools_and_testing/Client-side_JavaScript_frameworks/Introduction), but attempting to stray from requiring steep learning curves by sticking with basic web conventions and lanquages. It utilizes best of class source code tooling in order to be able to build a top-of-class, scalable solution. It also seeks to bridge gaps, and flexibly combine benefits of various headless strategies, such as server-side rendering and client-side rendering, thus offering you full control of the performance of your application without making any aspect overly difficult or painful to work around. The core of the framework is simple and abstract in order to allow developers to choose which front-end frameworks to utilize based on personal or organizational preference. Below outlines the core concepts and infrastructure of the accelerator, as well as example code illustrating how to structure the front end frameworks.


### Core Concepts
[JAM Stack](https://jamstack.org/) & [MACH Alliance](https://machalliance.org/mach-technology): This application is built using JAM Stack and Mack Alliance technologies and methods.

[GraphQL](https://graphql.org/learn/): The application relies on data sources that offer GraphQL API endpoints


### Example application setup
__Hosting / Server-Side__: Netlify (alternatives - Vercel, Firebase, AWS, Heroku, etc.)

__Codebase / Version Control__: GitHub (alternatives - BitBucket, SVN, etc.)

__CMS__: Contentful (alternatives - ContentStack, Sanity, Prismic, etc.)

__E-commerce__: Shopify (alternatives - BigCommerce, CommerceTools, etc.)

__Source Code Bundling__: Webpack (alternatives - Grunt, Gulp, etc.)

__JavaScript Framework__: Vanilla (alternatives - React, Vue, Angular, etc.)

__UI Components__: UI Kit (alternatives - Bootstrap, Tailwind, etc.)


### How it works
The back-end of the application consists of a single [Netlify serverless function](https://docs.netlify.com/functions/overview/) (__netlify/functions/gqlrequest.js__) for making GraphQL API requests to all data sources, and a single [Netlify edge function](https://docs.netlify.com/edge-functions/overview/) (__netlify/edge-functions/index.js__) to drive routing and server-side rendering. Both of these files rely on global environment variables that define API keys/tokens and other sensitive credentials to all data sources for the application. Both of these run server-side, so sensitive data is secure here, and is not contained as part of the source code. _NOTE_ - these also rely on general settings stored in the [__netlify.toml__ configuration file](https://docs.netlify.com/configure-builds/file-based-configuration/).

## Components

The headless accelerator includes a comprehensive set of components built on UI Kit. Each component extends the `ComponentAbstract` base class and integrates seamlessly with Contentful and the page template system.

### Component Documentation

Detailed documentation is available for each component in the `/docs` folder:

- **[Component Abstract](docs/component-abstract-usage.md)**: Base class for all components
- **[Accordion Component](docs/accordion-usage.md)**: Collapsible content sections with UI Kit accordion
- **[Article Component](docs/article-usage.md)**: Semantic article content with multiple format support
- **[Card Component](docs/card-usage.md)**: Styled content boxes with flexible layouts
- **[Cover Component](docs/cover-usage.md)**: Full-coverage media containers for images and videos
- **[Custom HTML Component](docs/custom-html-usage.md)**: Raw HTML and script embedding
- **[Grid Component](docs/grid-usage.md)**: Responsive grid layouts for arranging components
- **[Image Hotspot Component](docs/image-hotspot-usage.md)**: Interactive image markers with hover/click drops
- **[Product Component](docs/product-usage.md)**: E-commerce product displays with Shopify integration

### Quick Reference

#### Accordion Component
```bash
# Create accordion content types
npx contentful-migration --space-id YOUR_SPACE_ID --access-token YOUR_ACCESS_TOKEN contentful-migrations/26_accordion.js
npx contentful-migration --space-id YOUR_SPACE_ID --access-token YOUR_ACCESS_TOKEN contentful-migrations/27_accordionItem.js
```
- **Features**: Collapsible sections, rich text content, animation control
- **Use Cases**: FAQs, feature lists, organized content sections

#### Article Component
```bash
# Uses existing migration: 01_article.js
```
- **Features**: Multiple content formats (markdown, rich text, HTML), author attribution, lead text
- **Use Cases**: Blog posts, news articles, documentation, editorial content

#### Card Component
```bash
# Create card content type
npx contentful-migration --space-id YOUR_SPACE_ID --access-token YOUR_ACCESS_TOKEN contentful-migrations/29_card.js
```
- **Features**: Flexible layouts, image positioning, interactive elements, multiple styles
- **Use Cases**: Feature highlights, team members, service offerings, product previews

#### Cover Component
```bash
# Uses existing migration: 03_cover.js
```
- **Features**: Responsive media containers, video/image support, embed functionality
- **Use Cases**: Hero banners, background media, featured content, video presentations

#### Custom HTML Component
```bash
# Create custom HTML content type
npx contentful-migration --space-id YOUR_SPACE_ID --access-token YOUR_ACCESS_TOKEN contentful-migrations/06_customHtml.js
```
- **Features**: Raw HTML insertion, script execution, widget embedding
- **Use Cases**: Third-party widgets, custom forms, analytics codes, interactive content

#### Grid Component
```bash
# Create grid content type
npx contentful-migration --space-id YOUR_SPACE_ID --access-token YOUR_ACCESS_TOKEN contentful-migrations/15_grid.js

# Update section to support grid
npx contentful-migration --space-id YOUR_SPACE_ID --access-token YOUR_ACCESS_TOKEN contentful-migrations/16_update_section_components.js
```
- **Features**: Responsive layouts, breakpoint controls, gap sizing, match height, nested grids
- **Use Cases**: Card grids, mixed component layouts, responsive galleries, complex page structures

#### Image Hotspot Component
```bash
# Create hotspot content type
npx contentful-migration --space-id YOUR_SPACE_ID --access-token YOUR_ACCESS_TOKEN contentful-migrations/07_hotspot.js

# Create image hotspot content type
npx contentful-migration --space-id YOUR_SPACE_ID --access-token YOUR_ACCESS_TOKEN contentful-migrations/08_imageHotspot.js
```
- **Features**: Interactive image markers, customizable drops, hover/click triggers, responsive positioning
- **Use Cases**: Product showcases, interactive diagrams, location maps, feature highlights

#### Slider Component
```bash
# Create slider item content type
npx contentful-migration --space-id YOUR_SPACE_ID --access-token YOUR_ACCESS_TOKEN contentful-migrations/11_sliderItem.js

# Create slider content type
npx contentful-migration --space-id YOUR_SPACE_ID --access-token YOUR_ACCESS_TOKEN contentful-migrations/12_slider.js
```
- **Features**: Responsive carousel, multiple layouts, autoplay, navigation options, touch/swipe support
- **Use Cases**: Hero banners, product showcases, testimonials, image galleries, content carousels

#### Slideshow Component
```bash
# Create slideshow slide content type
npx contentful-migration --space-id YOUR_SPACE_ID --access-token YOUR_ACCESS_TOKEN contentful-migrations/13_slideshowSlide.js

# Create slideshow content type
npx contentful-migration --space-id YOUR_SPACE_ID --access-token YOUR_ACCESS_TOKEN contentful-migrations/14_slideshow.js
```
- **Features**: Full-screen slideshow, background images/videos, content overlays, Ken Burns effect, parallax animations
- **Use Cases**: Hero sections, portfolio displays, storytelling, brand showcases, immersive presentations

#### Product Component
```bash
# Requires existing Shopify integration
```
- **Features**: Shopify product integration, image galleries, variant selection, cart functionality
- **Use Cases**: Product pages, e-commerce displays, shopping experiences

## Documentation

- [Grid Component Usage](./docs/grid-usage.md) - Responsive grid layouts with breakpoint controls
- [Image Hotspot Component Usage](./docs/image-hotspot-usage.md) - Comprehensive guide for using the image hotspot component
- [Slider Component Usage](./docs/slider-usage.md) - Complete guide for the responsive slider component
- [Slideshow Component Usage](./docs/slideshow-usage.md) - Full-screen slideshow with background media and overlays
- [Contentful GraphQL Patterns](./docs/contentful-graphql-patterns.md) - Important GraphQL query patterns for Contentful collections
- [SCSS Best Practices](./docs/scss-best-practices.md) - Handling Sass deprecation warnings and migration strategies





