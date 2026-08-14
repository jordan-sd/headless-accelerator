module.exports = function (migration) {
  const siteSettings = migration.editContentType('siteSettings')

  // Header layout. Supersedes headerAlignment, which is only read as a
  // fallback when this field is empty (see resolveHeaderLayout in
  // netlify/edge-functions/index.js).
  siteSettings.createField('headerLayout').name('Header Layout').type('Symbol').required(false).validations([
    {
      'in': [
        'logo-left-nav-left',
        'logo-left-nav-right',
        'logo-left-nav-center',
        'logo-center-split',
        'logo-center-nav-below'
      ]
    }
  ]).defaultValue({ 'en-US': 'logo-left-nav-left' })

  siteSettings.changeFieldControl('headerLayout', 'builtin', 'dropdown', {
    helpText: 'Replaces Header Alignment. Leave blank on existing entries to keep using Header Alignment.'
  })

  siteSettings.changeFieldControl('headerAlignment', 'builtin', 'dropdown', {
    helpText: 'DEPRECATED - use Header Layout. Only read when Header Layout is empty.'
  })

  // Optional second menu, rendered on the right-hand side of the header.
  siteSettings.createField('headerMenuRight').name('Header Menu (Right)').type('Link').linkType('Entry').required(false).validations([
    {
      'linkContentType': [
        'navigationMenu'
      ]
    }
  ])

  siteSettings.changeFieldControl('headerMenuRight', 'builtin', 'entryLinkEditor', {
    helpText: 'Optional second menu. With a centered logo this fills the right-hand side; with other layouts it renders as a right-aligned utility nav.'
  })

  siteSettings.createField('headerContainerWidth').name('Header Container Width').type('Symbol').required(false).validations([
    {
      'in': [
        'default',
        'expand',
        'full'
      ]
    }
  ]).defaultValue({ 'en-US': 'default' })

  siteSettings.changeFieldControl('headerContainerWidth', 'builtin', 'dropdown', {
    helpText: 'default = fixed max width, expand = fills wide screens, full = edge to edge.'
  })

  siteSettings.createField('headerMobileBreakpoint').name('Header Mobile Breakpoint').type('Symbol').required(false).validations([
    {
      'in': [
        'sm',
        'md',
        'lg'
      ]
    }
  ]).defaultValue({ 'en-US': 'md' })

  siteSettings.changeFieldControl('headerMobileBreakpoint', 'builtin', 'dropdown', {
    helpText: 'Below this width the menu collapses into the off-canvas drawer. sm = 640px, md = 960px, lg = 1200px.'
  })

  siteSettings.createField('headerTransparent').name('Header Transparent').type('Boolean').required(false).defaultValue({ 'en-US': false })

  siteSettings.changeFieldControl('headerTransparent', 'builtin', 'boolean', {
    helpText: 'Overlays the header with no background - pair with a dark hero. With Header Sticky on, the solid bar returns on scroll.'
  })

  siteSettings.createField('headerDropbar').name('Header Dropbar').type('Boolean').required(false).defaultValue({ 'en-US': false })

  siteSettings.changeFieldControl('headerDropbar', 'builtin', 'boolean', {
    helpText: 'Stretches dropdowns to the full viewport width below the header.'
  })

  siteSettings.createField('headerDropdownAlign').name('Header Dropdown Align').type('Symbol').required(false).validations([
    {
      'in': [
        'left',
        'center',
        'right'
      ]
    }
  ]).defaultValue({ 'en-US': 'left' })

  siteSettings.createField('headerDropdownDuration').name('Header Dropdown Duration (ms)').type('Integer').required(false).validations([
    {
      range: { min: 0, max: 2000 }
    }
  ]).defaultValue({ 'en-US': 200 })

  siteSettings.createField('headerDropdownDelayHide').name('Header Dropdown Hide Delay (ms)').type('Integer').required(false).validations([
    {
      range: { min: 0, max: 2000 }
    }
  ]).defaultValue({ 'en-US': 800 })

  siteSettings.changeFieldControl('headerDropdownDelayHide', 'builtin', 'numberEditor', {
    helpText: 'How long a dropdown stays open after the pointer leaves it. Only applies in hover mode.'
  })

  // Group the new layout fields alongside the ones they relate to.
  siteSettings.moveField('headerLayout').afterField('headerSticky')
  siteSettings.moveField('headerMenuRight').afterField('headerMenu')
}
