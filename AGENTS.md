# AGENTS.md

This file provides context and instructions for AI coding agents working on the headless-accelerator project.

## Project Overview

This is a headless PWA accelerator built on JAM Stack and MACH Alliance principles. It's designed to be framework-agnostic while providing a solid foundation for composable web applications. The project uses vanilla JavaScript with UI Kit components, Contentful CMS for content management, and Netlify for hosting with serverless/edge functions.

**Key Technologies:**
- **Frontend**: Vanilla JavaScript, UI Kit components
- **CMS**: Contentful (GraphQL API)
- **E-commerce**: Shopify integration
- **Bundler**: Webpack 5
- **Hosting**: Netlify (serverless + edge functions)
- **Styling**: SCSS/Sass

## Architecture

### Directory Structure
- `/src` - Source code
  - `/components` - UI components extending ComponentAbstract
  - `/templates` - Page templates
  - `/graphql` - GraphQL queries for Contentful
  - `/scss` - Sass stylesheets
  - `/common` - Shared utilities
- `/netlify` - Netlify functions
  - `/functions/gqlrequest.js` - GraphQL API proxy
  - `/edge-functions/index.js` - Routing and SSR
- `/contentful-migrations` - Contentful content type migrations
- `/docs` - Component documentation
- `/public` - Static assets

### Component System
All components extend the `ComponentAbstract` base class. Each component:
- Integrates with Contentful content types
- Uses UI Kit for styling and behavior
- Follows a consistent render pattern
- Supports Contentful Live Preview and Inspector Mode via `subscribeToLiveUpdates()` and `applyLivePreviewProps()` inherited from `ComponentAbstract`
- Has corresponding documentation in `/docs`

## Build and Test Commands

### Development
```bash
npm run dev
```
Starts webpack-dev-server with hot reloading on the development configuration.

### Production Build
```bash
npm run build
```
Creates optimized production bundle using webpack.

### Contentful Migrations
```bash
npm run migrate                 # every migration in numerical order (new space)
npm run migrate -- 25 26        # only these, by number or filename
npm run migrate -- --list       # print the plan without applying anything
```
Creates/updates Contentful content types from `/contentful-migrations`. Reads
`CONTENTFUL_SPACE`, `CONTENTFUL_ENVIRONMENT` and `CONTENTFUL_MANAGEMENT_TOKEN`
(a Content Management API token — not the read-only `CONTENTFUL_TOKEN`) from
`.env`.

contentful-migration does not track what a space has already applied, so
re-running an applied migration fails on the first duplicate field. Run the full
set only against a new space.

### Linting
```bash
npm run lint
```
Check code quality across the entire project using ESLint 9.x with flat config.

```bash
npm run lint:fix
```
Automatically fix linting issues where possible.

```bash
npx eslint [file-path]
```
Lint specific files using the configuration in `eslint.config.js`.

## Code Style Guidelines

### JavaScript
- **ESLint 9.x**: Project uses modern ESLint with flat config (`eslint.config.js`)
- **Standard Style**: Follows Standard JavaScript style (no semicolons, single quotes, 2-space indent)
- **ES6+ Syntax**: Use const/let, arrow functions, destructuring, template literals
- **Component Patterns**: Follow existing patterns in ComponentAbstract for new components
- **Naming**: Use meaningful variable names (e.g., `contentfulData`, `componentElement`)
- **Functions**: Keep functions focused and single-purpose
- **Auto-fix**: Run `npm run lint:fix` before committing to automatically fix style issues

### Component Development
1. Extend `ComponentAbstract` base class
2. Implement required methods: `render()`, `getContentfulQuery()`
3. Use UI Kit classes and components for consistency
4. Document new components in `/docs` following existing patterns
5. Create corresponding Contentful migrations in `/contentful-migrations`

### SCSS/Sass
- Follow the patterns in `/src/scss`
- Use UI Kit variables and mixins where possible
- Avoid deprecated Sass features (see `/docs/scss-best-practices.md`)
- Use `@use` instead of `@import` for Sass modules
- Prefer `math.div()` over `/` for division operations

### File Naming
- Components: PascalCase (e.g., `AccordionComponent.js`)
- Utilities: camelCase (e.g., `graphqlClient.js`)
- Migrations: Numbered with descriptive names (e.g., `26_accordion.js`)
- Documentation: kebab-case (e.g., `accordion-usage.md`)

## Contentful Integration

### GraphQL Patterns
- All GraphQL queries are in `/src/graphql`
- Use `.graphql` files loaded via webpack-graphql-loader
- Follow collection query patterns documented in `/docs/contentful-graphql-patterns.md`
- Always include necessary fields for component rendering

### Content Types
Each component typically has:
1. A Contentful content type (created via migration)
2. A GraphQL query fragment
3. A JavaScript component class
4. Documentation in `/docs`

## Testing Instructions

### Manual Testing
1. Run `npm run dev` to start development server
2. Test components in browser at `http://localhost:8080`
3. Verify responsive behavior across breakpoints
4. Check browser console for errors
5. Test with Contentful preview mode when applicable

### Component Testing Checklist
- [ ] Component renders correctly with Contentful data
- [ ] UI Kit classes are applied properly
- [ ] Responsive behavior works across devices
- [ ] No console errors or warnings
- [ ] Accessibility features work (keyboard navigation, ARIA labels)
- [ ] Performance is acceptable (no layout shifts, fast rendering)

## Security Considerations

### Environment Variables
- Never commit API keys or tokens to version control
- Store sensitive credentials in Netlify environment variables
- Access credentials only in serverless/edge functions, never in client code
- Use `.env` for local development (already gitignored)

### API Requests
- All external API calls should go through `/netlify/functions/gqlrequest.js`
- Never expose API keys in client-side JavaScript
- Validate and sanitize user input before processing

## Automated Dependency Updates (Jules)

Jules should periodically check for outdated npm packages and update them automatically when new versions are available and the build succeeds. Follow this workflow:

### Update Workflow

1. **Check for outdated packages:**
   ```bash
   npm outdated --json
   ```
   Review the output to identify packages with available updates. Note the `current`, `wanted`, and `latest` versions for each.

2. **Update packages one at a time (or in small related groups):**
   - Start with **patch** and **minor** updates first — these are lowest risk.
   - For each update, modify the version in `package.json` to pin to the **latest working version** (e.g., change `"^5.89.0"` to `"^5.98.0"`).
   - Run `npm install` to apply the update.

3. **Verify the build passes:**
   ```bash
   npm run build
   ```
   The production webpack build must complete without errors.

4. **Run the linter:**
   ```bash
   npm run lint
   ```
   Ensure no new linting errors are introduced.

5. **If the build and lint succeed:**
   - Keep the update in `package.json` with the latest working version.
   - Move on to the next package.

6. **If the build or lint fails:**
   - Revert the change in `package.json` back to the previous working version.
   - Run `npm install` to restore the working state.
   - Log which package and version caused the failure for reference.
   - Move on to the next package.

7. **After all updates are processed:**
   - Ensure `package.json` reflects the latest **successfully tested** version for every updated package.
   - Ensure `package-lock.json` is updated and consistent.
   - Commit all changes with a conventional commit message:
     ```
     chore: update dependencies to latest working versions
     ```
   - Include a summary in the PR description listing which packages were updated and which (if any) failed.

### Update Priority Order

Process updates in this order to minimize risk:
1. **Dev dependencies** (linters, build tools) — lower risk to production
2. **Polyfill/shim packages** (browserify-*, buffer, etc.) — typically stable
3. **Core dependencies** (contentful, uikit, marked, etc.) — higher risk, test carefully

### Safety Rules

- **Never skip the build verification step.** Every update must pass `npm run build`.
- **Update `package.json` version ranges** to reflect the latest working version (keep the `^` prefix for semver flexibility).
- **Major version bumps** (e.g., `5.x` → `6.x`) require extra caution:
  - Check the package changelog for breaking changes.
  - If breaking changes exist that require code modifications, note them but **do not make the code changes automatically** — flag them for human review instead.
- **Do not update** `webpack-graphql-loader` beyond `1.x` — it has a specific API this project depends on.
- **Lock file**: Always commit the updated `package-lock.json` alongside `package.json`.

### Packages Requiring Extra Care

| Package | Notes |
|---------|-------|
| `webpack` | Major updates may require config changes in `webpack.config.js` and `webpack.dev.config.js` |
| `sass` / `sass-loader` | Updates may introduce new deprecation warnings; verify SCSS compilation |
| `uikit` | UI framework — visual regression possible; flag for human review on major bumps |
| `eslint` / `@eslint/js` | Must stay in sync; verify `eslint.config.js` compatibility |
| `@contentful/*` | API changes could break CMS integration; test GraphQL queries still work |
| `graphql` | Build-time dependency for webpack-graphql-loader; loader supports >=0.11.7 |
| `webpack-graphql-loader` | Pinned to `1.x` — do not update |

### Current Dependency Status (Last checked: May 8, 2026)

**Recently updated packages** (via npm upgrade):
- `@contentful/live-preview`: 4.9.5 → 4.10.4
- `@contentful/rich-text-html-renderer`: 17.1.6 → 17.2.2
- `crypto-browserify`: 3.12.0 → 3.12.1
- `dotenv`: 17.3.1 → 17.4.2
- `eslint`: 10.0.1 → 10.3.0
- `globals`: 17.3.0 → 17.6.0
- `graphql`: 0.12.3 → 16.14.0 ✨ (major update tested and working)
- `jsdom`: 28.1.0 → 29.1.1 ✨ (major update tested and working)
- `marked`: 17.0.3 → 18.0.3 ✨ (major update tested and working)
- `sass`: 1.69.5 → 1.99.0
- `sass-loader`: 16.0.7 → 16.0.8
- `uikit`: 3.25.13 → 3.25.16
- `webpack`: 5.89.0 → 5.106.2
- `webpack-cli`: 6.0.1 → 7.0.2 ✨ (major update tested and working)

**All packages are now up-to-date!** No major version updates pending.

**Pinned packages** (do not update):
- `webpack-graphql-loader` @ 1.x — Specific API this project depends on

**Up-to-date packages**:
- `uikit` @ 3.25.16 — Latest stable, fully compliant with UIKit 3.25 migration requirements

## Common Tasks

### Adding a New Component
1. Create Contentful migration in `/contentful-migrations/[number]_[name].js`
2. Run migration to create content type
3. Create GraphQL query in `/src/graphql/[name].graphql`
4. Create component class in `/src/components/[Name]Component.js` extending ComponentAbstract
5. **Add live preview + inspector mode support** — update `generateFrontEndComponent()` to accept an optional `liveData` parameter, call `this.subscribeToLiveUpdates()` after the initial data fetch, and call `this.applyLivePreviewProps(element, data.sys.id, 'fieldId')` on key rendered field elements (see `docs/component-abstract-usage.md` for the full pattern)
6. Add component to template system if needed
7. Create documentation in `/docs/[name]-usage.md`
8. Update README.md with component reference

### Updating Dependencies
- Test thoroughly after updating UI Kit (may affect component styling)
- Check for Sass deprecation warnings after updating sass/sass-loader
- Verify webpack configuration after webpack updates
- Test Contentful integration after updating @contentful packages

### Debugging
- Check browser console for client-side errors
- Review Netlify function logs for serverless errors
- Verify GraphQL queries in Contentful GraphQL playground
- Use webpack-dev-server source maps for debugging

## Commit Message Guidelines

Use conventional commit format:
- `feat: add new slider component`
- `fix: resolve accordion animation issue`
- `docs: update grid component documentation`
- `refactor: simplify card component render logic`
- `style: fix SCSS deprecation warnings`
- `chore: update dependencies`

## Pull Request Guidelines

1. Ensure all changes are tested locally
2. Update documentation for any component changes
3. Include screenshots for UI changes
4. Reference related issues or tasks
5. Keep PRs focused on a single feature/fix
6. Update README.md if adding new components

## Important Notes

### UI Kit Version
This project uses UI Kit 3.25.13 and is **fully compliant with UIKit 3.25 migration requirements**. When adding or modifying components:
- Reference [UI Kit documentation](https://getuikit.com/docs/introduction)
- Use existing UI Kit components where possible
- Follow UI Kit naming conventions for classes and attributes
- **Migration status**: All breaking changes from UIKit 3.17→3.25 have been applied:
  - ✅ Accordion uses `uk-accordion-default` class and JS-generated icons (`<span uk-accordion-icon></span>`)
  - ✅ Images use native `loading="lazy"` attribute (not deprecated `uk-img`)
  - ✅ Height viewport uses `min:` option syntax (not deprecated `minHeight`)
  - ✅ Parallax uses `start`/`end` options (not deprecated `viewport`)
  - ✅ Drop/Dropdown uses modern syntax
  - ✅ SCSS styles (no deprecated Less variables)

### Netlify Configuration
- Edge functions handle routing and SSR
- Serverless functions proxy GraphQL requests
- Configuration in `netlify.toml`
- Build settings should use `npm run build`

### Webpack Configuration
- `webpack.config.js` - Production build
- `webpack.dev.config.js` - Development server
- Custom loaders for GraphQL and SCSS
- Polyfills for Node.js modules in browser

## Resources

- [Project README](./README.md)
- [Component Documentation](./docs/)
- [UI Kit Docs](https://getuikit.com/docs/introduction)
- [Contentful GraphQL API](https://www.contentful.com/developers/docs/references/graphql/)
- [Netlify Functions](https://docs.netlify.com/functions/overview/)
