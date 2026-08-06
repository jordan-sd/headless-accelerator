
module.exports = function (migration) {
  const shopifyCollection = migration.createContentType('shopifyCollection').name('Shopify Collection').displayField('title')
  shopifyCollection.createField('title').name('Title').type('Symbol').required(true)
  shopifyCollection.createField('shopifyCollection').name('Shopify Collection').type('Symbol').required(true)
}
