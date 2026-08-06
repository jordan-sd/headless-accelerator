
const fs = require('fs')

const envContent = `CONTENTFUL_SPACE=${process.env.CONTENTFUL_SPACE}
CONTENTFUL_ENVIRONMENT=${process.env.CONTENTFUL_ENVIRONMENT}
CONTENTFUL_TOKEN=${process.env.CONTENTFUL_TOKEN}
CONTENTFUL_PREVIEW=${process.env.CONTENTFUL_PREVIEW}
SHOPIFY_STORE=${process.env.SHOPIFY_STORE}
SHOPIFY_TOKEN=${process.env.SHOPIFY_TOKEN}`

fs.writeFileSync('./.env', envContent)
