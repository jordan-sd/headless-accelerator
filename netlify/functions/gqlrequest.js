const dataSourceConfig = {
  contentful: {

    endpoint: `https://graphql.contentful.com/content/v1/spaces/${process.env.CONTENTFUL_SPACE}/environments/${process.env.CONTENTFUL_ENVIRONMENT}`,
    headers: {
      'Content-Type': 'application/json',

      'Authorization': `Bearer ${process.env.CONTENTFUL_TOKEN}`
    }
  },
  bigcommerce: {
    endpoint: 'https://{STORE}.com/graphql',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer {TOKEN}'
    }
  },
  shopify: {

    endpoint: `https://${process.env.SHOPIFY_STORE}/api/2025-04/graphql.json`,
    headers: {
      'Content-Type': 'application/json',

      'X-Shopify-Storefront-Access-Token': `${process.env.SHOPIFY_TOKEN}`
    }
  },
  commercetools: {
    endpoint: 'https://api.{REGION}.commercetools.com/{PROJECT_KEY}/graphql',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer {TOKEN}'
    }
  }
}

const previewMode = process.env.CONTENTFUL_PREVIEW

exports.handler = async function (event) {
  const requestData = JSON.parse(event.body)

  // Update preview setting for Contentful in query if preview mode is on
  if (requestData.query.includes('preview: false') && previewMode === 'true') {
    requestData.query = requestData.query.replace('preview: false', 'preview: true')
  }

  const response = await fetch(dataSourceConfig[requestData.dataSource].endpoint, {
    method: 'POST',
    headers: dataSourceConfig[requestData.dataSource].headers,
    body: JSON.stringify({ query: requestData.query, variables: requestData.variables })
  })

  return {
    statusCode: response.status,
    body: await response.text()
  }
}
