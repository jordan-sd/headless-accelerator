import UIkit from 'uikit'
import { variantForOptions } from './utils'

let globalPriceLow = 0
let globalPriceHigh = 0

export function getPriceRange (product) {
  // Set low to first variant price
  let priceLow = parseFloat(product.variants[0].priceV2.amount)
  let priceHigh = parseFloat(product.variants[0].priceV2.amount)

  // Loop through variants to determine range
  for (const variant of product.variants) {
    priceHigh = parseFloat(variant.priceV2.amount) > priceHigh ? parseFloat(variant.priceV2.amount) : priceHigh
    priceLow = parseFloat(variant.priceV2.amount) < priceLow ? parseFloat(variant.priceV2.amount) : priceLow
  }

  let priceStr

  if (priceHigh === priceLow) {
    priceStr = new Intl.NumberFormat('en-US', { style: 'currency', currency: product.variants[0].priceV2.currencyCode }).format(parseFloat(product.variants[0].priceV2.amount))
  } else {
    priceStr = `${new Intl.NumberFormat('en-US', { style: 'currency', currency: product.variants[0].priceV2.currencyCode }).format(parseFloat(priceLow))} - ${new Intl.NumberFormat('en-US', { style: 'currency', currency: product.variants[0].priceV2.currencyCode }).format(parseFloat(priceHigh))}`
  }

  globalPriceHigh = priceHigh
  globalPriceLow = priceLow

  return priceStr
}

function updateBasicDetails (product, frontEndComponent) {
  const elements = {
    '#product_vendor': product.vendor,
    '#product_title': product.title,
    '#product_description': product.descriptionHtml
  }

  Object.entries(elements).forEach(([selector, value]) => {
    const element = frontEndComponent.querySelector(selector)
    if (element) element.innerHTML = value
  })
}

function createOptionSelector (option, product) {
  const formSection = document.createElement('div')
  formSection.className = 'uk-margin'

  const optionLabel = document.createElement('label')
  optionLabel.innerHTML = option.name
  optionLabel.setAttribute('for', option.name.toLowerCase().replace(/ /, '_'))

  const optionSelector = document.createElement('select')
  optionSelector.className = 'uk-select'
  optionSelector.setAttribute('aria-label', 'Select')
  optionSelector.setAttribute('name', option.name.toLowerCase().replace(/ /, '_'))
  optionSelector.innerHTML = '<option value="">Select</option>'
  optionSelector.addEventListener('change', (e) => updateDetails(e, product))

  option.values.forEach(value => {
    const optionElem = document.createElement('option')
    optionElem.setAttribute('value', value)
    optionElem.innerHTML = value
    optionSelector.append(optionElem)
  })

  formSection.append(optionLabel, optionSelector)
  return formSection
}

function addSizeChart (formSection, product) {
  const modalElem = document.createElement('div')
  modalElem.id = 'size_chart_modal'
  modalElem.className = 'uk-modal-container'
  modalElem.innerHTML = `<div class="uk-modal-dialog uk-modal-body uk-margin-auto-vertical">
        <button class="uk-modal-close-default" type="button" uk-close></button>
        <iframe src="${product.sizeChart}" title="${product.title} Size Chart" style="width: 100%; height: 80vh;"></iframe>
    </div>`
  document.body.append(modalElem)
  UIkit.modal(modalElem)

  const linkElem = document.createElement('a')
  linkElem.className = 'uk-link-muted'
  linkElem.title = 'View Size Chart'
  linkElem.href = '#size_chart_modal'
  linkElem.setAttribute('uk-toggle', '')
  linkElem.innerHTML = 'Size Chart'
  formSection.append(linkElem)
}

function setupAddToCart (product, frontEndComponent) {
  const addToCartBtn = frontEndComponent.querySelector('#add_to_cart')
  if (!addToCartBtn) return

  if (product.availableForSale) {
    addToCartBtn.disabled = product.variants.length > 1
    if (product.variants.length === 1) {
      addToCartBtn.setAttribute('data-variant-id', product.variants[0].id)
    }
  } else {
    addToCartBtn.hidden = true
    const alert = document.createElement('div')
    alert.className = 'uk-alert-danger'
    alert.setAttribute('uk-alert', true)
    alert.innerHTML = 'Not Currently Available'
    addToCartBtn.parentElement.prepend(alert)
  }
}

export function productDetails (product, frontEndComponent) {
  updateBasicDetails(product, frontEndComponent)

  if (frontEndComponent.querySelector('#product_price')) {
    frontEndComponent.querySelector('#product_price').innerHTML =
            product.variants.length > 1 ? getPriceRange(product) :
              new Intl.NumberFormat('en-US', { style: 'currency', currency: product.variants[0].priceV2.currencyCode })
                .format(parseFloat(product.variants[0].priceV2.amount))
  }

  const productOptions = frontEndComponent.querySelector('#product_options')
  if (!productOptions) return

  if (product.variants.length > 1) {
    const optionsForm = document.createElement('form')
    optionsForm.id = 'product_options_form'
    productOptions.append(optionsForm)

    product.options.forEach(option => {
      const formSection = createOptionSelector(option, product)
      if (option.name.toLowerCase() === 'size' && product.sizeChart) {
        addSizeChart(formSection, product)
      }
      optionsForm.append(formSection)
    })

    const qtyWrapper = document.createElement('div')
    qtyWrapper.className = 'uk-margin'
    qtyWrapper.innerHTML = '<label for="quantity">Quantity</label><input class="uk-input" type="number" id="quantity" name="quantity" min="1" max="50" value="1">'
    optionsForm.append(qtyWrapper)

    qtyWrapper.querySelector('input').addEventListener('change', (e) => {
      e.target.value = Math.min(Math.max(parseInt(e.target.value), parseInt(e.target.min)), parseInt(e.target.max))
    })
  } else {
    productOptions.innerHTML = '<form id="product_options_form"><div class="uk-margin"><label for="quantity">Quantity</label><input class="uk-input" type="number" id="quantity" name="quantity" min="1" max="50" value="1"></div></form>'
  }

  setupAddToCart(product, frontEndComponent)
}

function formatPrice (price, currency) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(parseFloat(price))
}

function updatePriceDisplay (priceElement, product) {
  if (globalPriceHigh === globalPriceLow) {
    priceElement.innerHTML = formatPrice(product.variants[0].priceV2.amount, product.variants[0].priceV2.currencyCode)
  } else {
    priceElement.innerHTML = `${formatPrice(globalPriceLow, product.variants[0].priceV2.currencyCode)} - ${formatPrice(globalPriceHigh, product.variants[0].priceV2.currencyCode)}`
  }
}

function updateAddToCartButton (button, isAvailable, variantId = null) {
  button.hidden = !isAvailable
  button.disabled = !isAvailable || !variantId
  if (variantId) {
    button.setAttribute('data-variant-id', variantId)
  }
}

function showUnavailableAlert (addToCartButton) {
  const alert = document.createElement('div')
  alert.className = 'uk-alert-danger'
  alert.setAttribute('uk-alert', true)
  alert.innerHTML = 'Selected Options Not Currently Available'
  addToCartButton.parentElement.prepend(alert)
}

function updateProductImage (valueStr) {
  const thumbnails = document.querySelectorAll('#product_thumbnails li')
  if (!thumbnails.length) return

  for (let i = 0; i < thumbnails.length; i++) {
    if ('options' in thumbnails[i].dataset && valueStr.includes(thumbnails[i].dataset.options)) {
      if (window.innerWidth >= 960) {
        thumbnails[i].querySelector('a').click()
      } else {
        UIkit.slider(document.querySelector('#product_thumbnails').closest('.uk-slider')).show(i)
      }
      break
    }
  }
}

function getSelectedOptions () {
  const result = {
    valueStr: '',
    selectedOptions: {},
    allOptionsSelected: true
  }

  let isFirst = true
  const form = document.forms.product_options_form

  for (const option of form.elements) {
    result.allOptionsSelected = result.allOptionsSelected && !(typeof option.value !== 'undefined' && option.value === '')

    if (option.tagName !== 'FIELDSET' && option.value !== '') {
      result.selectedOptions[option.previousElementSibling.textContent] = option.value
      result.valueStr += isFirst ? option.value : `|${option.value}`
      isFirst = false
    }
  }

  return result
}

function handleVariantUpdate (priceElement, addToCartButton, selectedVariant) {
  if (priceElement) {
    priceElement.innerHTML = formatPrice(selectedVariant.priceV2.amount, selectedVariant.priceV2.currencyCode)
  }

  if (addToCartButton) {
    if (selectedVariant.available) {
      updateAddToCartButton(addToCartButton, true, selectedVariant.id)
    } else {
      updateAddToCartButton(addToCartButton, false)
      showUnavailableAlert(addToCartButton)
    }
  }
}

function updateDetails (e, product) {
  const alertDanger = document.querySelector('.uk-alert-danger')
  if (alertDanger) {
    alertDanger.parentElement.removeChild(alertDanger)
  }

  const { valueStr, selectedOptions, allOptionsSelected } = getSelectedOptions()
  const priceElement = document.querySelector('#product_price')
  const addToCartButton = document.querySelector('#add_to_cart')

  if (!valueStr || !allOptionsSelected) {
    if (priceElement) updatePriceDisplay(priceElement, product)
    if (addToCartButton) updateAddToCartButton(addToCartButton, true, null)
    return
  }

  updateProductImage(valueStr)

  const selectedVariant = variantForOptions(product, selectedOptions)
  if (!selectedVariant) return

  handleVariantUpdate(priceElement, addToCartButton, selectedVariant)
}
