// Applies Contentful content type migrations in numerical order.
//
//   npm run migrate                          # every pending migration, 01 upward
//   npm run migrate -- --list                # print the plan, apply nothing
//   npm run migrate -- 25 26                 # only these, in the order given
//   npm run migrate -- 25_siteSettings.js    # filenames work too
//   npm run migrate -- --force 26            # re-apply even if already recorded
//   npm run migrate -- --no-state            # apply blind, record nothing
//
// State tracking
// -------------
// contentful-migration itself has no notion of which migrations an environment
// has already seen, so re-running an applied migration used to fail on the first
// field it tried to create twice. This runner keeps that record in Contentful,
// alongside the schema it describes, in a single `migrationState` entry:
//
//   content type  migrationState   { key: Symbol, applied: Object }
//   entry         key = 'migrations', applied = ['21_navigationMenu.js', ...]
//
// Both are created on first run. The entry is deliberately left as a draft — it
// is infrastructure, not content, and nothing should publish it.
//
// The record is per space + environment, so a fresh environment starts empty and
// replays the full set. If the state calls fail (a token without management
// scope, for instance) the run degrades to the old blind behaviour with a
// warning rather than stopping.

const fs = require('fs')
const path = require('path')
const { spawnSync } = require('child_process')

require('dotenv').config({ quiet: true })

const MIGRATIONS_DIR = path.join(__dirname, 'contentful-migrations')
const CMA_BASE = 'https://api.contentful.com'
const STATE_CONTENT_TYPE = 'migrationState'
const STATE_KEY = 'migrations'
const CMA_CONTENT_TYPE_HEADER = 'application/vnd.contentful.management.v1+json'

const space = process.env.CONTENTFUL_SPACE
const environment = process.env.CONTENTFUL_ENVIRONMENT || 'master'
const token = process.env.CONTENTFUL_MANAGEMENT_TOKEN

const args = process.argv.slice(2)
const listOnly = args.includes('--list')
const force = args.includes('--force')
const noState = args.includes('--no-state')
const requested = args.filter((arg) => !arg.startsWith('--'))

// =============================================================================
// Migration discovery
// =============================================================================

// Leading number, so a gap in the sequence does not reorder anything and 10
// sorts after 9 rather than after 1.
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

// =============================================================================
// Contentful Management API
// =============================================================================

function envPath (suffix) {
  return `${CMA_BASE}/spaces/${space}/environments/${environment}${suffix}`
}

async function cma (url, { method = 'GET', body, version, contentType } = {}) {
  const headers = { Authorization: `Bearer ${token}` }
  if (body) headers['Content-Type'] = CMA_CONTENT_TYPE_HEADER
  if (version !== undefined) headers['X-Contentful-Version'] = String(version)
  if (contentType) headers['X-Contentful-Content-Type'] = contentType

  const response = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  })

  if (response.status === 404) return null
  if (!response.ok) {
    throw new Error(`${method} ${url} -> ${response.status} ${response.statusText}\n${await response.text()}`)
  }
  return response.status === 204 ? null : response.json()
}

// The state entry has to be written in the environment's default locale, which
// is not 'en-US' in every space.
async function defaultLocale () {
  const locales = await cma(envPath('/locales'))
  const fallback = (locales && locales.items && locales.items.find((item) => item.default)) || null
  return fallback ? fallback.code : 'en-US'
}

// `create` is false for read-only callers. --list must not bring the tracking
// content type into existence as a side effect of asking what would happen: a
// command that only reports should never write to the space.
async function ensureStateContentType (create = true) {
  const existing = await cma(envPath(`/content_types/${STATE_CONTENT_TYPE}`))
  if (existing) return true
  if (!create) return false

  const created = await cma(envPath(`/content_types/${STATE_CONTENT_TYPE}`), {
    method: 'PUT',
    body: {
      name: 'Migration State',
      description: 'Written by run-migrations.js. Records which migrations this environment has applied. Not content — do not edit or publish.',
      displayField: 'key',
      fields: [
        { id: 'key', name: 'Key', type: 'Symbol', required: true, localized: false },
        { id: 'applied', name: 'Applied Migrations', type: 'Object', required: false, localized: false }
      ]
    }
  })

  // Entries can only be created against a published content type.
  await cma(envPath(`/content_types/${STATE_CONTENT_TYPE}/published`), {
    method: 'PUT',
    version: created.sys.version
  })

  console.log(`Created the ${STATE_CONTENT_TYPE} content type in ${space}/${environment}.`)
  return true
}

async function readState (locale) {
  const query = `?content_type=${STATE_CONTENT_TYPE}&fields.key=${STATE_KEY}&limit=1`
  const result = await cma(envPath(`/entries${query}`))
  const entry = result && result.items && result.items[0]
  if (!entry) return { entry: null, applied: [] }

  const value = entry.fields && entry.fields.applied && entry.fields.applied[locale]
  return { entry, applied: Array.isArray(value) ? value : [] }
}

async function writeState (entry, applied, locale) {
  const fields = {
    key: { [locale]: STATE_KEY },
    applied: { [locale]: applied }
  }

  if (!entry) {
    return cma(envPath('/entries'), {
      method: 'POST',
      contentType: STATE_CONTENT_TYPE,
      body: { fields }
    })
  }

  return cma(envPath(`/entries/${entry.sys.id}`), {
    method: 'PUT',
    version: entry.sys.version,
    body: { fields }
  })
}

// =============================================================================
// Apply
// =============================================================================

function applyMigration (file, index, total) {
  console.log(`[${index + 1}/${total}] ${file}`)

  const result = spawnSync('npx', [
    '--yes',
    'contentful-migration',
    '--space-id', space,
    '--environment-id', environment,
    '--access-token', token,
    '--yes',
    path.join(MIGRATIONS_DIR, file)
  ], { stdio: 'inherit' })

  console.log('')
  return result.status === 0
}

async function main () {
  const available = allMigrations()

  if (!available.length) {
    console.error(`No migrations found in ${MIGRATIONS_DIR}`)
    process.exit(1)
  }

  const missing = []
  if (!space) missing.push('CONTENTFUL_SPACE')
  if (!token) missing.push('CONTENTFUL_MANAGEMENT_TOKEN')

  // --list is useful without credentials, but it can only show the recorded
  // state when it has them.
  if (missing.length && !listOnly) {
    console.error(`Missing environment variable(s): ${missing.join(', ')}`)
    console.error('CONTENTFUL_MANAGEMENT_TOKEN is a Content Management API token — a personal access')
    console.error('token from Contentful under Settings > API keys > Content management tokens. It is')
    console.error('not the same as CONTENTFUL_TOKEN, which is the read-only delivery token.')
    process.exit(1)
  }

  // -- Read the applied record
  let locale = 'en-US'
  let stateEntry = null
  let applied = []
  let stateAvailable = false

  if (!noState && !missing.length) {
    try {
      locale = await defaultLocale()
      const present = await ensureStateContentType(!listOnly)

      if (present) {
        const state = await readState(locale)
        stateEntry = state.entry
        applied = state.applied
        stateAvailable = true
      } else {
        console.log(`No ${STATE_CONTENT_TYPE} record in ${space}/${environment} yet — it is created on the first real run.\n`)
      }
    } catch (error) {
      console.warn('Could not read migration state, continuing without it:')
      console.warn(`  ${error.message.split('\n')[0]}`)
      console.warn('  Already-applied migrations will fail on their first duplicate field.\n')
    }
  }

  // -- Decide what to run
  const selected = requested.length ? resolveRequested(available) : available
  const skipped = stateAvailable && !force ? selected.filter((file) => applied.includes(file)) : []
  const migrations = selected.filter((file) => !skipped.includes(file))

  if (listOnly) {
    const target = `space ${space || '<CONTENTFUL_SPACE unset>'}, environment ${environment}`
    if (!stateAvailable) {
      console.log(`Migration state unavailable — showing all ${selected.length} selected migration(s) for ${target}:`)
      selected.forEach((file, i) => console.log(`  ${String(i + 1).padStart(2)}. ${file}`))
      process.exit(0)
    }
    console.log(`${target}\n`)
    console.log(`Already applied (${applied.length}):`)
    applied.forEach((file) => console.log(`  ✓ ${file}`))
    console.log(`\nWould apply (${migrations.length}):`)
    migrations.forEach((file, i) => console.log(`  ${String(i + 1).padStart(2)}. ${file}`))
    process.exit(0)
  }

  if (skipped.length) {
    console.log(`Skipping ${skipped.length} already-applied migration(s): ${skipped.join(', ')}`)
    console.log('Use --force to re-apply them anyway.\n')
  }

  if (!migrations.length) {
    console.log(`Nothing to apply — ${space}/${environment} is up to date.`)
    return
  }

  console.log(`Applying ${migrations.length} migration(s) to space ${space}, environment ${environment}\n`)

  // -- Apply, recording each success as it happens so a mid-run failure leaves
  //    an accurate record and the next run picks up where this one stopped.
  const newlyApplied = []
  let failure = null

  for (let i = 0; i < migrations.length; i++) {
    const file = migrations[i]
    if (!applyMigration(file, i, migrations.length)) {
      failure = file
      break
    }
    newlyApplied.push(file)
  }

  if (stateAvailable && newlyApplied.length) {
    const record = applied.concat(newlyApplied.filter((file) => !applied.includes(file)))
    try {
      await writeState(stateEntry, record, locale)
      console.log(`Recorded ${newlyApplied.length} migration(s) in ${STATE_CONTENT_TYPE}.`)
    } catch (error) {
      console.warn('Applied successfully, but could not record state:')
      console.warn(`  ${error.message.split('\n')[0]}`)
      console.warn(`  Record these manually or re-run with: npm run migrate -- ${newlyApplied.join(' ')}`)
    }
  }

  if (failure) {
    console.error(`\nMigration failed: ${failure}`)
    console.error('Migrations after this one were not applied. Fix the migration and re-run —')
    console.error('the ones that already succeeded are recorded and will be skipped.')
    process.exit(1)
  }

  console.log(`Applied ${newlyApplied.length} migration(s) successfully.`)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
