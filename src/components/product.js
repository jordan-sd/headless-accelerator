import { postData, imageForSize, resolver } from '../common/utils'
import ComponentAbstract from './component-abstract'
import UIkit from 'uikit'
import { productDetails } from '../common/product-details'

// GraphQL
import productNodeQuery from '../graphql/shopify/productNodeQuery.graphql'
// import productNodesQuery from '/./graphql/productNodesQuery.graphql';
// import productConnectionQuery from './graphql/productConnectionQuery.graphql';
// import productByHandleQuery from './graphql/productByHandleQuery.graphql';
// import productRecommendationsQuery from './graphql/productRecommendations.graphql';

export default class Product extends ComponentAbstract {
  type () {
    return this.constructor.name
  }

  getData (contentType, entryId) {
    return postData('/.netlify/functions/gqlrequest', {
      dataSource: 'contentful',
      query: `query($entryId: String!) {
                ${contentType}(id: $entryId, preview: false) {
                    title
                    shopifyProduct
                    sys {
                        id
                    }
                }
            }`,
      variables: { entryId: entryId }
    })
      .then(response => response)
  }

  getProductData (source, productId, query) {
    return postData('/.netlify/functions/gqlrequest', {
      dataSource: source,
      query: query,
      variables: { id: productId }
    })
      .then(response => response)
  }

  async generateFrontEndComponent (liveData = null) {
    let productContentfulData
    if (liveData) {
      productContentfulData = liveData
    } else {
      const response = await this.getData(this.templateId, this.entryId)
      productContentfulData = response.data.product
      this.subscribeToLiveUpdates(productContentfulData)
    }
    let product

    const productElem = document.createElement('div')
    productElem.setAttribute('uk-grid', true)
    productElem.innerHTML = `<div id="product_media" class="uk-width-3-5@m uk-section">
    <ul id="image_gallery" class="uk-switcher uk-margin uk-visible@m" uk-lightbox>
        
    </ul>
    <div class="slider-wrapper">
        <div id="thumbnail_slider">
            <div class="uk-position-relative">
                <div class="uk-slider-container">
                    <ul id="product_thumbnails" class="uk-slider-items uk-child-width-1-6@m uk-grid-small" uk-switcher="connect: #image_gallery; animation: uk-animation-fade">
                    
                    </ul>
                </div>
                <a class="uk-position-center-left-out uk-visible@m" href="#" uk-slidenav-previous uk-slider-item="previous"></a>
                <a class="uk-position-center-right-out uk-visible@m" href="#" uk-slidenav-next uk-slider-item="next"></a>
                <ul class="uk-slider-nav uk-dotnav uk-flex-center uk-margin uk-hidden@m" uk-margin></ul>
            </div>
        </div>
    </div>
</div>
<div id="product_details" class="uk-width-2-5@m uk-section uk-background-default">
    <p id="product_vendor" class="uk-text-muted uk-text-uppercase uk-margin-small-bottom"></p>
    <h1 id="product_title" class="uk-margin-remove"></h1>
    <p id="product_price" class="uk-text-large"></p>
    <div id="product_description" class="uk-margin-top">
        
    </div>
    <div id="product_options" class="uk-margin-top"></div>
    <div id="button_wrapper" class="uk-margin-medium-bottom uk-margin-medium-top uk-grid-small" uk-grid>
        <div class="uk-width-1-1">
            <button id="add_to_cart" class="uk-button uk-button-primary uk-width-1-1" type="button">Add to Cart</a>
        </div>
    </div>
</div>`

    if (productContentfulData.shopifyProduct !== null) {
      const shopifyProductId = atob(productContentfulData.shopifyProduct)
      const productResponse = await this.getProductData('shopify', shopifyProductId, productNodeQuery)
      product = resolver(productResponse.data.node)

      // Breadcrumb
      if (document.querySelector('.uk-breadcrumb li span')) {
        document.querySelector('.uk-breadcrumb li span').innerHTML = product.title
      }

      // Image Gallery
      if (product.images.length) {
        for (const image of product.images) {
          const mainImageItem = document.createElement('li')
          const thumbnailItem = document.createElement('li')
          const imageSrc = imageForSize(image, { maxWidth: 1200, maxHeight: 1200 })

          if (image.altText !== '' && image.altText !== null && image.altText.split('-').length > 1) {
            thumbnailItem.setAttribute('data-options', image.altText.split('-')[1].trim())
          }

          if (productElem.querySelector('#image_gallery')) {
            mainImageItem.className = 'uk-cover-container'
            mainImageItem.innerHTML = `<canvas width="1200" height="1200"></canvas>
                        <img src="${imageSrc}" alt="${image.altText}" loading="lazy" uk-cover>
                        <a class="uk-position-cover" href="${imageSrc}">
                            <svg xmlns="http://www.w3.org/2000/svg" width="23.859" height="24.402" viewBox="0 0 23.859 24.402" class="uk-position-large uk-position-bottom-right">
                                <g transform="translate(-1025.468 -1026.829)">
                                    <path data-name="Path 411" d="M1039.671,1026.829a9.639,9.639,0,0,0-7.209,16.057l-6.716,6.716a.954.954,0,1,0,1.349,1.35l6.769-6.77a9.65,9.65,0,1,0,5.806-17.353Zm0,17.4a7.747,7.747,0,1,1,7.747-7.748A7.756,7.756,0,0,1,1039.671,1044.232Z" fill="#666"/>
                                    <path data-name="Path 412" d="M1048.891,1038.313h-2.881v-2.881a.954.954,0,1,0-1.909,0v2.881h-2.881a.954.954,0,0,0,0,1.909h2.881v2.882a.954.954,0,0,0,1.909,0v-2.882h2.881a.954.954,0,0,0,0-1.909Z" transform="translate(-5.383 -2.782)" fill="#666"/>
                                </g>
                            </svg>
                            <span class="sr-only">Zoom In</span>
                        </a>`

            // Dynamically set canvas aspect ratio specific to image
            mainImageItem.querySelector('img').onload = (e) => {
              e.target.previousElementSibling.width = e.target.naturalWidth
              e.target.previousElementSibling.height = e.target.naturalHeight
            }

            productElem.querySelector('#image_gallery').append(mainImageItem)
          }

          if (productElem.querySelector('#product_thumbnails')) {
            thumbnailItem.innerHTML = `<a href="#">
                            <div class="uk-cover-container">
                                <canvas width="600" height="600"></canvas>
                                <img src="${imageSrc}" alt="${image.altText}" uk-cover>
                            </div>
                        </a>`

            // Dynamically set canvas aspect ratio specific to image
            thumbnailItem.querySelector('img').onload = (e) => {
              e.target.previousElementSibling.width = e.target.naturalWidth
              e.target.previousElementSibling.height = e.target.naturalHeight
            }

            productElem.querySelector('#product_thumbnails').append(thumbnailItem)

            thumbnailItem.querySelector('a').addEventListener('click', (e) => {
              if (e.target.closest('ul').querySelector('.selected')) {
                e.target.closest('ul').querySelector('.selected').classList.remove('selected')
              }
              e.target.closest('li').classList.add('selected')
            })
          }
        }

        UIkit.slider(productElem.querySelector('#thumbnail_slider'), { finite: true })
      }

      // Product Details
      productDetails(product, productElem)
    }

    return productElem
  }
}
