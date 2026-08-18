// =============================================================================
// Document shell
// =============================================================================
//
// The <head> and the frame around the page body.
//
// What changed in Phase 2: there is no loading spinner and no
// `body:not(.loaded) { visibility: hidden }`. The body arrives fully rendered,
// so there is nothing to hide and nothing to wait for. CSS is a real stylesheet
// link — webpack extracts it to /css/site.css — rather than being injected by
// the bundle, which under SSR would mean a flash of unstyled content.
//
// The script is deferred and does progressive enhancement only.
//
// =============================================================================

import { attrs, escapeHtml } from './html.js'

function renderHead ({ page, settings, canonical, isPreview }) {
  const title = page?.seoTitle || page?.title || settings.defaultSeoTitle || 'Sleep Doctor'
  const description = page?.seoDescription || settings.defaultSeoDescription || ''

  // customStyles and customScripts are raw escape hatches for administrators,
  // set on a single site-settings entry that only staff can edit. They are
  // interpolated unescaped by design — that is the entire point of the field —
  // which is why nothing else in this codebase is.
  const customStyles = settings.customStyles ? `<style>${settings.customStyles}</style>` : ''

  return `<meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${escapeHtml(title)}</title>
    ${description ? `<meta name="description"${attrs({ content: description })}>` : ''}
    ${canonical ? `<link rel="canonical"${attrs({ href: canonical })}>` : ''}
    ${isPreview ? '<meta name="robots" content="noindex, nofollow">' : ''}
    <meta property="og:title"${attrs({ content: title })}>
    ${description ? `<meta property="og:description"${attrs({ content: description })}>` : ''}
    <meta property="og:type" content="website">
    <link rel="icon" href="/favicon.ico" type="image/x-icon">
    <link rel="apple-touch-icon" href="/apple-icon.png">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Lato:wght@400;700&family=PT+Serif:wght@700&display=swap">
    <link rel="stylesheet" href="/css/site.css">
    ${customStyles}`
}

export function renderDocument ({ page, settings = {}, header, main, footer, canonical, isPreview = false, status = 200 }) {
  // The flag drives the preview-only live-update listener in src/app.js. Reading
  // it from the DOM rather than baking it into the bundle keeps one build
  // artifact for preview and production.
  const previewAttr = isPreview ? ' data-preview="true"' : ''

  return `<!DOCTYPE html>
<html lang="en">
<head>
    ${renderHead({ page, settings, canonical, isPreview })}
</head>
<body${previewAttr}${attrs({ 'data-status': status !== 200 ? String(status) : null })}>
    <a class="sd-skip-link" href="#main">Skip to content</a>
    ${header}
    <main id="main">${main}</main>
    ${footer}
    <script src="/js/theme-bundle.js" defer></script>
    ${settings.customScripts || ''}
</body>
</html>`
}
