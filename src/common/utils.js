// POST method implementation:
export async function postData (url = '', data = {}) {
  // Default options are marked with *
  const response = await fetch(url, {
    method: 'POST', // *GET, POST, PUT, DELETE, etc.
    // mode: 'cors', // no-cors, *cors, same-origin
    cache: 'no-cache', // *default, no-cache, reload, force-cache, only-if-cached
    // credentials: 'same-origin', // include, *same-origin, omit
    headers: {
      'Content-Type': 'application/json'
    },
    // redirect: 'follow', // manual, *follow, error
    // referrerPolicy: 'no-referrer', // no-referrer, *no-referrer-when-downgrade, origin, origin-when-cross-origin, same-origin, strict-origin, strict-origin-when-cross-origin, unsafe-url
    body: JSON.stringify(data) // body data type must match 'Content-Type' header
  })
  return response.json() // parses JSON response into native JavaScript objects
}

// Function to convert into camel Case
export function camelCase (str) {
  // Using replace method with regEx
  return str.replace(/(?:^\w|[A-Z]|\b\w)/g, (word, index) => {
    return index === 0 ? word.toLowerCase() : word.toUpperCase()
  }).replace(/\s+/g, '')
}

export function pascalCasetoKebabCase (str) {
  return str.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()
}

export function imageForSize (image, { maxWidth, maxHeight }) {
  const splitUrl = image.src.split('?')
  const notQuery = splitUrl[0]
  const query = splitUrl[1] ? `?${splitUrl[1]}` : ''

  // Use the section before the query
  const imageTokens = notQuery.split('.')

  // Take the token before the file extension and append the dimensions
  const imagePathIndex = imageTokens.length - 2

  imageTokens[imagePathIndex] = `${imageTokens[imagePathIndex]}_${maxWidth}x${maxHeight}`

  return `${imageTokens.join('.')}${query}`
}

export function variantForOptions (product, options) {
  return product.variants.find((variant) => {
    return variant.selectedOptions.every((selectedOption) => {
      return options[selectedOption.name] === selectedOption.value.valueOf()
    })
  })
}

export function resolver (obj) {
  for (const property in obj) {
    if (Object.hasOwn(obj, property)) {
      if (typeof obj[property] === 'object' && !Array.isArray(obj[property]) && obj[property] !== null && Object.hasOwn(obj[property], 'edges')) {
        obj[property] = obj[property].edges.map(item => item.node)
      }
    }
  }

  return obj
}
