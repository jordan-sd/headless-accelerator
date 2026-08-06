# SCSS Best Practices

## Handling Sass Deprecation Warnings

### The Issue
Sass has deprecated the `@import` rule in favor of the modern `@use` and `@forward` syntax. However, UI Kit and other third-party libraries may still use the old syntax.

### Our Solution
We've configured webpack to suppress deprecation warnings from dependencies using the `quietDeps: true` option in both webpack config files.

**Configuration Location:**
- `webpack.config.js` (production)
- `webpack.dev.config.js` (development)

**Setting:**
```javascript
{
    loader: "sass-loader",
    options: {
        implementation: require("sass"),
        api: "modern",
        sassOptions: {
            quietDeps: true // Suppress deprecation warnings from dependencies
        }
    }
}
```

### What This Does
- ✅ Suppresses `@import` deprecation warnings from `node_modules` (UI Kit)
- ✅ Still shows warnings for your own SCSS files
- ✅ Doesn't modify third-party library files
- ✅ Future-proof for when libraries update to `@use`

### Migration Strategy

#### For Third-Party Libraries (UI Kit)
- **Keep using `@import`** - Don't change these imports
- The `quietDeps` setting suppresses their warnings
- Wait for UI Kit to update their code

#### For Your Custom SCSS
You can gradually migrate to the modern syntax:

**Old syntax (deprecated):**
```scss
@import "global/global.scss";
@import "theme/variables.scss";
```

**New syntax (recommended):**
```scss
@use "global/global";
@use "theme/variables" as vars;
```

**Important Notes:**
1. **UI Kit imports must stay as `@import`** because UI Kit's internal files use `@import`
2. Only migrate your custom SCSS files to `@use`
3. Variables from `@use` need to be namespaced: `vars.$primary-color`

### Current Structure

```scss
// site.scss

// Your custom imports (can migrate to @use eventually)
@import "global/global.scss";

// UI Kit imports (MUST stay as @import)
@import "../../node_modules/uikit/src/scss/variables-theme.scss";
@import "../../node_modules/uikit/src/scss/mixins-theme.scss";
@import "../../node_modules/uikit/src/scss/uikit.scss";

// Your custom styles below
```

### Why Not Migrate Everything Now?

1. **UI Kit compatibility** - UI Kit's SCSS files use `@import` internally
2. **Mixed syntax issues** - Can't mix `@use` and `@import` for the same file
3. **Variable access** - UI Kit variables are accessed differently with `@use`
4. **Breaking changes** - Would require refactoring all UI Kit variable references

### Future Migration Path

When UI Kit updates to use `@use`:
1. Update UI Kit to the new version
2. Migrate your custom SCSS to `@use`
3. Update variable references to use namespaces
4. Remove `quietDeps: true` to see all warnings again

### References
- [Sass @import deprecation](https://sass-lang.com/d/import)
- [Sass @use documentation](https://sass-lang.com/documentation/at-rules/use)
- [UI Kit GitHub](https://github.com/uikit/uikit) - Watch for Sass migration updates
