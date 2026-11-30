// Site settings — header and footer refresh against the 2026-11 Figma
//
// Global / Header and Global / Footer were re-read from Figma on 2026-11-30 and
// the chrome rebuilt against them. Two settings changes fall out of that.
//
// 1. `copyrightText` (new). Figma draws two different copyright lines:
//    "© 2026 Sleep Doctor. All rights reserved." on Standard and
//    "©2026 Sleep Doctor LLC" on Simple. Hardcoding either one puts a legal
//    entity name in code, so it becomes an editor field. Left empty, the footer
//    renders "© {current year} {site title}. All rights reserved." It also
//    replaces `settings.copyrightYear`, which footer.js read but no migration
//    ever created, so it was always empty.
//
// 2. Help text only, no schema change:
//    - `headerVariant`: Simple now renders the logo alone with no menu, as
//      Figma draws it. Before, it still rendered the nav.
//    - `headerPromoText`: the promo line is centred on the top bar, not on the
//      right, and on mobile gets its own band.
//    - `newsletterHeading` and `footerTagline` now render as the title and
//      description of the footer signup block, as Figma draws them.
//
// Social icons need no field. A `footerSocialMenu` item picks its icon with
// its existing `cssClass` (facebook, x, youtube, instagram, tiktok). See
// docs/site-settings-usage.md.

module.exports = function (migration) {
  const settings = migration.editContentType('siteSettings')

  settings.createField('copyrightText').name('Copyright Text').type('Symbol').required(false)
  settings.moveField('copyrightText').afterField('footerLegalMenu')

  settings.changeFieldControl('copyrightText', 'builtin', 'singleLine', {
    helpText: 'Footer copyright line, e.g. "© 2026 Sleep Doctor. All rights reserved." Leave empty to use the current year and the site title.'
  })
  settings.changeFieldControl('headerVariant', 'builtin', 'dropdown', {
    helpText: 'Navigation shows the top bar and the full menu. Simple shows the centred logo only: no menu. Use it for focused pages such as checkout or a landing page.'
  })
  settings.changeFieldControl('headerPromoText', 'builtin', 'singleLine', {
    helpText: 'Centred on the top bar, e.g. "Free 2-Day Shipping on At-Home Sleep Studies!" On mobile it gets its own band.'
  })
  settings.changeFieldControl('newsletterHeading', 'builtin', 'singleLine', {
    helpText: 'Title of the footer signup block, e.g. "Better sleep, delivered".'
  })
  settings.changeFieldControl('footerTagline', 'builtin', 'multipleLine', {
    helpText: 'Short line under the signup title, e.g. "Join our mailing list for sleep tips and offers."'
  })
}
