
module.exports = function (migration) {
  // Create image hotspot content type
  const imageHotspot = migration.createContentType('imageHotspot').name('Image Hotspot').displayField('title')

  // Component title
  imageHotspot.createField('title').name('Title').type('Symbol').required(false)

  // Main image
  imageHotspot.createField('image').name('Image').type('Link').required(true).linkType('Asset').validations([
    {
      linkMimetypeGroup: ['image']
    }
  ])

  // Hotspots array
  imageHotspot.createField('hotspots').name('Hotspots').type('Array').required(false).items({
    type: 'Link',
    linkType: 'Entry',
    validations: [
      {
        linkContentType: ['hotspot']
      }
    ]
  })

  // CSS class for image
  imageHotspot.createField('imageClass').name('Image CSS Class').type('Symbol').required(false)

  // CSS class for container
  imageHotspot.createField('containerClass').name('Container CSS Class').type('Symbol').required(false)
}
