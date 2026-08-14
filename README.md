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

### Contentful Setup

Content types are defined as [contentful-migration](https://github.com/contentful/contentful-migration)
scripts in `/contentful-migrations`, numbered in the order they must be applied.
To provision a new space, set `CONTENTFUL_SPACE`, `CONTENTFUL_ENVIRONMENT` and
`CONTENTFUL_MANAGEMENT_TOKEN` in `.env`, then run them all:

```bash
npm run migrate
```

`CONTENTFUL_MANAGEMENT_TOKEN` is a Content Management API personal access token
(Contentful → Settings → API keys → Content management tokens). It is not
`CONTENTFUL_TOKEN`, which is the read-only delivery token the site renders with.

To apply a subset — topping up a space that already has the earlier types —
name the migrations by number or filename:

```bash
npm run migrate -- 25 26          # just the site settings content type
npm run migrate -- --list         # print the plan without applying anything
```

> contentful-migration does not track which migrations a space has already seen.
> Re-applying one fails on the first field it tries to create twice, so run the
> full set only against a new space.

### Quick Reference

The numbers below are the migrations each component needs, for use with
`npm run migrate -- <numbers>`. They are already included in a full
`npm run migrate`.

#### Accordion Component
```bash
npm run migrate -- 01 02
```
- **Features**: Collapsible sections, rich text content, animation control
- **Use Cases**: FAQs, feature lists, organized content sections

#### Article Component
```bash
npm run migrate -- 03
```
- **Features**: Multiple content formats (markdown, rich text, HTML), author attribution, lead text
- **Use Cases**: Blog posts, news articles, documentation, editorial content

#### Card Component
```bash
npm run migrate -- 04
```
- **Features**: Flexible layouts, image positioning, interactive elements, multiple styles
- **Use Cases**: Feature highlights, team members, service offerings, product previews

#### Cover Component
```bash
npm run migrate -- 05
```
- **Features**: Responsive media containers, video/image support, embed functionality
- **Use Cases**: Hero banners, background media, featured content, video presentations

#### Custom HTML Component
```bash
npm run migrate -- 06
```
- **Features**: Raw HTML insertion, script execution, widget embedding
- **Use Cases**: Third-party widgets, custom forms, analytics codes, interactive content

#### Grid Component
```bash
# 15 creates the tile type; 16 creates grid and adds it to tile
npm run migrate -- 15 16
```
- **Features**: Responsive layouts, breakpoint controls, gap sizing, match height, nested grids
- **Use Cases**: Card grids, mixed component layouts, responsive galleries, complex page structures

#### Image Hotspot Component
```bash
# 07 creates the hotspot type, 08 the image hotspot that references it
npm run migrate -- 07 08
```
- **Features**: Interactive image markers, customizable drops, hover/click triggers, responsive positioning
- **Use Cases**: Product showcases, interactive diagrams, location maps, feature highlights

#### Slider Component
```bash
npm run migrate -- 11 12
```
- **Features**: Responsive carousel, multiple layouts, autoplay, navigation options, touch/swipe support
- **Use Cases**: Hero banners, product showcases, testimonials, image galleries, content carousels

#### Slideshow Component
```bash
npm run migrate -- 13 14
```
- **Features**: Full-screen slideshow, background images/videos, content overlays, Ken Burns effect, parallax animations
- **Use Cases**: Hero sections, portfolio displays, storytelling, brand showcases, immersive presentations

#### Product Component
```bash
# Requires existing Shopify integration
npm run migrate -- 09 10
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





