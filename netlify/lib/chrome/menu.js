// =============================================================================
// Menu rendering
// =============================================================================
//
// Menus come from the `navigationMenu` content type's free-form JSON `menu`
// field: an array of { title, url, children, cssClass, openInNewTab }, nested to
// any depth. Every value in there is author-supplied, so nothing reaches the
// markup without going through html.js.
//
// =============================================================================

import { attrs, classNames, escapeHtml, safeClassList, safeUrl } from '../html.js'

export function itemsOf (menu) {
  const items = menu?.menu
  return Array.isArray(items) ? items.filter(Boolean) : []
}

export function childrenOf (item) {
  return Array.isArray(item?.children) ? item.children.filter(Boolean) : []
}

// safeUrl() already escapes, so href is interpolated directly. Passing it
// through attrs() would escape it a second time and turn `&` into `&amp;amp;`.
export function linkAttrs (item) {
  const extra = attrs({
    target: item.openInNewTab ? '_blank' : null,
    rel: item.openInNewTab ? 'noopener noreferrer' : null
  })
  return ` href="${safeUrl(item.url)}"${extra}`
}

export function renderLink (item, className) {
  // An editor can flag an item with a `highlight` cssClass to pick up the
  // tertiary treatment Figma gives "SLEEP QUIZ" in the Learn row.
  const editorClasses = safeClassList(item.cssClass)
  const isHighlight = editorClasses.split(/\s+/).includes('highlight')

  return `<a class="${classNames(className, isHighlight && `${className}--highlight`, editorClasses)}"${linkAttrs(item)}>${escapeHtml(item.title)}</a>`
}

// -- Desktop: a flat row of links, with any children rendered as a dropdown.
export function renderNavRow (items, blockClass) {
  if (!items.length) return ''

  const links = items.map((item) => {
    const children = childrenOf(item)

    if (!children.length) {
      return `<li class="${blockClass}__item">${renderLink(item, `${blockClass}__link`)}</li>`
    }

    // The trigger is a button, not a link: it opens a panel rather than
    // navigating, and script sets aria-expanded. Rendered expanded-false and
    // hidden so the markup is correct before any JS runs.
    return `<li class="${blockClass}__item ${blockClass}__item--has-children" data-behaviour="dropdown">
        <button class="${blockClass}__link ${blockClass}__trigger" type="button" aria-expanded="false">${escapeHtml(item.title)}</button>
        <ul class="${blockClass}__panel" hidden>
          ${children.map((child) => `<li>${renderLink(child, `${blockClass}__sublink`)}</li>`).join('')}
        </ul>
      </li>`
  })

  return `<ul class="${blockClass}__list">${links.join('')}</ul>`
}

// -- Mobile: the whole tree as nested disclosure lists inside the off-canvas
//    panel. Rendered fully expanded, because that is the state that works with
//    no JavaScript; the behaviour script collapses it on load.
export function renderNavTree (items, depth = 0) {
  if (!items.length) return ''

  const links = items.map((item) => {
    const children = childrenOf(item)

    if (!children.length) {
      return `<li class="sd-offcanvas__item">${renderLink(item, 'sd-offcanvas__link')}</li>`
    }

    return `<li class="sd-offcanvas__item sd-offcanvas__item--has-children" data-behaviour="disclosure">
        <button class="sd-offcanvas__link sd-offcanvas__trigger" type="button" aria-expanded="true">${escapeHtml(item.title)}</button>
        ${renderNavTree(children, depth + 1)}
      </li>`
  })

  return `<ul class="sd-offcanvas__list sd-offcanvas__list--depth-${depth}">${links.join('')}</ul>`
}
