
// Applies Contentful content type migrations in numerical order.
//
//   npm run migrate                          # every migration, 01 upward
//   npm run migrate -- --list                # print the plan, apply nothing
//   npm run migrate -- 25 26                 # only these, in the order given
//   npm run migrate -- 25_siteSettings.js    # filenames work too
//
// contentful-migration has no notion of which migrations a space has already
// seen, so re-running an applied migration fails on the first field it tries to
// create twice. Run the full set against a new space; name the ones you want
// when topping up an existing space.

const fs = require('fs')
const path = require('path')
const { spawnSync } = require('child_process')

require('dotenv').config({ quiet: true })

const MIGRATIONS_DIR = path.join(__dirname, 'contentful-migrations')

const space = process.env.CONTENTFUL_SPACE
const environment = process.env.CONTENTFUL_ENVIRONMENT || 'master'
const token = process.env.CONTENTFUL_MANAGEMENT_TOKEN

const args = process.argv.slice(2)
const listOnly = args.includes('--list')
const requested = args.filter((arg) => !arg.startsWith('--'))

// Leading number, so the gap at 17-20 does not reorder anything and 10 sorts
// after 9 rather than after 1.
function sequenceOf (file) {
  const match = file.match(/^(\d+)/)
  return match ? parseInt(match[1], 10) : Number.MAX_SAFE_INTEGER
}

function allMigrations () {
  return fs.readdirSync(MIGRATIONS_DIR)
    .filter((file) => file.endsWith('.js'))
    .sort((a, b) => sequenceOf(a) - sequenceOf(b) || a.localeCompare(b))
}

// Accepts '25', '25_siteSettings', or the full filename.
function resolveRequested (available) {
  return requested.map((arg) => {
    const bare = arg.replace(/\.js$/, '')
    const match = available.find((file) => file === arg || file.replace(/\.js$/, '') === bare) ||
      available.find((file) => sequenceOf(file) === parseInt(bare, 10) && /^\d+$/.test(bare))
    if (!match) {
      console.error(`No migration matches "${arg}". Available:\n  ${available.join('\n  ')}`)
      process.exit(1)
    }
    return match
  })
}

const available = allMigrations()
const migrations = requested.length ? resolveRequested(available) : available

if (!migrations.length) {
  console.error(`No migrations found in ${MIGRATIONS_DIR}`)
  process.exit(1)
}

if (listOnly) {
  console.log(`Would apply ${migrations.length} migration(s) to space ${space || '<CONTENTFUL_SPACE unset>'}, environment ${environment}:`)
  migrations.forEach((file, i) => console.log(`  ${String(i + 1).padStart(2)}. ${file}`))
  process.exit(0)
}

const missing = []
if (!space) missing.push('CONTENTFUL_SPACE')
if (!token) missing.push('CONTENTFUL_MANAGEMENT_TOKEN')
if (missing.length) {
  console.error(`Missing environment variable(s): ${missing.join(', ')}`)
  console.error('CONTENTFUL_MANAGEMENT_TOKEN is a Content Management API token — a personal access')
  console.error('token from Contentful under Settings > API keys > Content management tokens. It is')
  console.error('not the same as CONTENTFUL_TOKEN, which is the read-only delivery token.')
  process.exit(1)
}

console.log(`Applying ${migrations.length} migration(s) to space ${space}, environment ${environment}\n`)

migrations.forEach((file, i) => {
  console.log(`[${i + 1}/${migrations.length}] ${file}`)

  const result = spawnSync('npx', [
    '--yes',
    'contentful-migration',
    '--space-id', space,
    '--environment-id', environment,
    '--access-token', token,
    '--yes',
    path.join(MIGRATIONS_DIR, file)
  ], { stdio: 'inherit' })

  if (result.status !== 0) {
    console.error(`\nMigration failed: ${file}`)
    console.error('Migrations after this one were not applied. If the failure is "field already')
    console.error('exists", that migration has already been applied to this environment — name the')
    console.error('remaining ones explicitly, e.g. npm run migrate -- 26')
    process.exit(result.status || 1)
  }

  console.log('')
})

console.log(`Applied ${migrations.length} migration(s) successfully.`)
