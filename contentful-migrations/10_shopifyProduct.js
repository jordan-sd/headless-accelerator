
module.exports = function (migration) {
  const shopifyProduct = migration.createContentType('shopifyProduct').name('Shopify Product').displayField('title')
  shopifyProduct.createField('title').name('Title').type('Symbol').required(true)
  shopifyProduct.createField('shopifyProduct').name('Shopify Product').type('Symbol').required(true)
}
