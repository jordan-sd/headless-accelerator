export const meta = {
  name: 'build-sections',
  description: 'Spec, model, build and review a batch of Figma sections in parallel pipelines',
  whenToUse: 'When rebuilding several Figma sections at once — a whole family (all six Text sections) or a phase milestone. For one section use the build-section skill instead; this exists for the fan-out.',
  phases: [
    { title: 'Spec', detail: 'read each section from Figma, resolve values to tokens' },
    { title: 'Model', detail: 'author the Contentful migration and usage doc' },
    { title: 'Build', detail: 'server-rendered markup, SCSS partial, enhancement JS' },
    { title: 'Review', detail: 'token-guard and design-parity per section' }
  ]
}

// Section names exactly as they appear in the Figma library, passed as `args`.
//
// Defaults to the Text family's remaining sections — the cheapest ones to build
// and the ones that prove the pattern before Media and Product raise the stakes.
// Text / Content and Text / Header+Subhead are already built and are omitted so
// a default run does not redo them; pass them in `args` to rebuild either.
const SECTIONS = Array.isArray(args) && args.length
  ? args
  : [
      'Text / List',
      'Text / Accordion',
      'Text / Tabs',
      'Text / Comparison'
    ]

log(`Building ${SECTIONS.length} section(s): ${SECTIONS.join(', ')}`)

const SPEC_SCHEMA = {
  type: 'object',
  required: ['section', 'nodeId', 'spec', 'unresolved', 'blocked'],
  properties: {
    section: { type: 'string' },
    nodeId: { type: 'string' },
    spec: { type: 'string', description: 'The full implementable spec: structure, tokens, variants, states, responsive behaviour' },
    unresolved: {
      type: 'array',
      description: 'Values that did not map to a token, excluding Figma annotation furniture',
      items: {
        type: 'object',
        required: ['at', 'value', 'why'],
        properties: { at: { type: 'string' }, value: { type: 'string' }, why: { type: 'string' } }
      }
    },
    blocked: { type: 'boolean', description: 'true when unresolved values make the spec unsafe to implement' }
  }
}

const FINDINGS_SCHEMA = {
  type: 'object',
  required: ['findings'],
  properties: {
    findings: {
      type: 'array',
      items: {
        type: 'object',
        required: ['file', 'rule', 'detail', 'severity'],
        properties: {
          file: { type: 'string' },
          rule: { type: 'string' },
          detail: { type: 'string' },
          severity: { type: 'string', enum: ['high', 'medium', 'low'] }
        }
      }
    }
  }
}

// Each section runs its own spec -> model -> build -> review chain. No barrier
// between stages: 'Text / Content' can be in review while 'Text / Tabs' is still
// being specced, which matters because Figma reads are the slow part.
const results = await pipeline(
  SECTIONS,

  // -- Stage 1: spec
  (section) => agent(
    `Read the "${section}" section from the Figma library and return a token-resolved implementation spec.\n\n` +
    'Set blocked=true if any unresolved value would have to be guessed at to implement the section. ' +
    'Figma sticky notes and "Dev Note" frames are not unresolved values — exclude them and say so.',
    { agentType: 'figma-spec', label: `spec:${section}`, phase: 'Spec', schema: SPEC_SCHEMA }
  ),

  // -- Stage 2: content model. A blocked spec stops this section's chain here
  //    rather than modelling fields around a value nobody has confirmed.
  (spec, section) => {
    if (!spec) return null
    if (spec.blocked) {
      log(`SKIPPED ${section} — spec blocked on ${spec.unresolved.length} unresolved value(s), needs a human decision`)
      return { section, spec, blocked: true }
    }
    return agent(
      `Author the Contentful content type migration and usage doc for the "${section}" section.\n\n` +
      `Figma node: ${spec.nodeId}\n\nSpec:\n${spec.spec}`,
      { agentType: 'contentful-modeler', label: `model:${section}`, phase: 'Model' }
    ).then((model) => ({ section, spec, model, blocked: false }))
  },

  // -- Stage 3: implementation
  (prev, section) => {
    if (!prev || prev.blocked) return prev
    return agent(
      `Implement the "${section}" section in the front end: server-rendered markup in the edge function, ` +
      `one SCSS partial, and progressive-enhancement JS only if the section is genuinely interactive.\n\n` +
      `Spec:\n${prev.spec.spec}\n\nContent model just created:\n${prev.model}`,
      { agentType: 'section-builder', label: `build:${section}`, phase: 'Build' }
    ).then((build) => ({ ...prev, build }))
  },

  // -- Stage 4: review. token-guard reads the diff; design-parity needs a dev
  //    server and is expected to report that it could not verify when there
  //    isn't one. Both run concurrently — neither depends on the other.
  (prev, section) => {
    if (!prev || prev.blocked) return prev
    return parallel([
      () => agent(
        `Review the changes just made for the "${section}" section against this repo's rules.`,
        { agentType: 'token-guard', label: `guard:${section}`, phase: 'Review', schema: FINDINGS_SCHEMA }
      ),
      () => agent(
        `Compare the implemented "${section}" section against Figma node ${prev.spec.nodeId}. ` +
        'If no dev server or no page uses the section yet, report that you could not verify rather than passing it.',
        { agentType: 'design-parity', label: `parity:${section}`, phase: 'Review' }
      )
    ]).then(([guard, parity]) => ({ ...prev, guard, parity }))
  }
)

const done = results.filter(Boolean)
const blocked = done.filter((r) => r.blocked)
const built = done.filter((r) => !r.blocked)
const failed = SECTIONS.filter((s) => !done.some((r) => r.section === s))

const highFindings = built.flatMap((r) =>
  (r.guard?.findings || []).filter((f) => f.severity === 'high').map((f) => ({ section: r.section, ...f }))
)

log(`Built ${built.length}, blocked ${blocked.length}, failed ${failed.length}, ${highFindings.length} high-severity finding(s)`)

return {
  built: built.map((r) => ({
    section: r.section,
    nodeId: r.spec.nodeId,
    model: r.model,
    build: r.build,
    findings: r.guard?.findings || [],
    parity: r.parity
  })),
  // Needs a human decision on each unresolved value before these can proceed.
  blocked: blocked.map((r) => ({ section: r.section, unresolved: r.spec.unresolved })),
  failed,
  highFindings,
  nextStep: 'Review the findings, then apply the pending migrations with `npm run migrate` — the agents deliberately did not.'
}
