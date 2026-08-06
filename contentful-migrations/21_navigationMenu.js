module.exports = function (migration) {
  // Create the navigation menu content type
  const navigationMenu = migration.createContentType('navigationMenu')
    .name('Navigation Menu')
    .description('Navigation menus that can be used on the site')
    .displayField('menuTitle')

  // Menu Title field
  navigationMenu.createField('menuTitle')
    .name('Menu Title')
    .type('Symbol')
    .required(false)

  // Menu JSON field
  navigationMenu.createField('menu')
    .name('Menu')
    .type('Object')
    .required(false)
}
