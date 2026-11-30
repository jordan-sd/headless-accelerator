// =============================================================================
// Global / Footer — mobile link-column accordion
// =============================================================================
//
// What is already true before this runs: netlify/lib/chrome/footer.js rendered
// every column as a plain heading over a visible list of links, at every width.
// With no JavaScript that is the whole footer, readable and navigable.
//
// Each column heading also carries a <button aria-expanded aria-controls>,
// rendered `hidden`. This reveals the buttons and collapses the lists, which is
// the Figma mobile frame (2316:2414): collapsed rows with a chevron.
//
// There is no viewport logic here. Which rendering shows is CSS's job, at the
// same breakpoint as the type scale (src/scss/components/_footer.scss): above
// it the buttons are display:none and the lists display regardless of
// `hidden`, so desktop shows open columns with no tab stop that does nothing.
// Keeping the breakpoint out of this file means there is no second copy of
// $sd-type-breakpoint to drift, and no resize listener.
//
// Keyboard: native <button>, so Enter and Space work and nothing needs trapping.
// Motion: the chevron rotation is the only animation, and the stylesheet only
// transitions it under prefers-reduced-motion: no-preference.
//
// =============================================================================

export default function initFooterAccordion (root) {
  root.querySelectorAll('.sd-footer__toggle[aria-controls]').forEach((toggle) => {
    const panel = document.getElementById(toggle.getAttribute('aria-controls'))
    if (!panel) return

    const setOpen = (open) => {
      toggle.setAttribute('aria-expanded', String(open))
      panel.hidden = !open
    }

    // Figma draws every row collapsed and no expanded state.
    setOpen(false)
    toggle.hidden = false

    toggle.addEventListener('click', () => {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true')
    })
  })
}
