const GENERATORS = '_system/generators'
const SEGMENTS_UNDER = '_system/scripts/templater/segmentsUnder.js'
const SLUG = '_system/scripts/templater/slug.js'
const CREATION_RULES = '_system/scripts/frontmatter/creationRules.js'

// A new note's frontmatter, from its content type. A field with no value stays
// empty for the writer to complete, as the templates always have.
module.exports = async function prepareFrontmatter(
  tp,
  contentType,
  values = {},
  loadModule,
) {
  const rules = (await loadModule(CREATION_RULES))(contentType)
  const generators = await loadGenerators(contentType.id, rules, loadModule)
  const inputs = await generatorInputs(tp, loadModule)
  return assemble(contentType.id, rules, { generators, inputs, values })
}

// What a generator can use, backed by Obsidian. Generators get no file access.
async function generatorInputs(tp, loadModule) {
  const segmentsUnder = await loadModule(SEGMENTS_UNDER)
  return {
    formatLocalTime: format => tp.date.now(format),
    segmentsUnder: root => segmentsUnder(tp, root),
    slug: await loadModule(SLUG),
  }
}

async function loadGenerators(contentType, rules, loadModule) {
  const generators = {}
  for (const [name, rule] of Object.entries(rules)) {
    if (!rule?.generated || Object.hasOwn(generators, rule.generator)) continue
    try {
      generators[rule.generator] = await loadModule(
        `${GENERATORS}/${rule.generator}.js`,
      )
    } catch (cause) {
      throw new Error(
        `${contentType}.${name}: generator "${rule.generator}": ${cause.message}`,
        { cause },
      )
    }
  }
  return generators
}

function assemble(contentType, rules, context) {
  const unknown = Object.keys(context.values).filter(
    name => !Object.hasOwn(rules, name),
  )
  if (unknown.length > 0) {
    throw new Error(`${contentType}: no properties named ${unknown.join(', ')}`)
  }
  return Object.fromEntries(
    Object.entries(rules)
      .filter(
        ([name, rule]) =>
          !rule?.optional || Object.hasOwn(context.values, name),
      )
      .map(([name, rule]) => [
        name,
        resolve(`${contentType}.${name}`, name, rule, context),
      ]),
  )
}

function resolve(where, name, rule, { generators, inputs, values }) {
  const supplied = Object.hasOwn(values, name)
  if (supplied && rule?.owned)
    throw new Error(`${where}: set by the content type, so leave it out`)
  if (supplied && values[name] === undefined)
    throw new Error(`${where}: supplied as undefined`)
  if (supplied) return values[name]
  if (!rule) return null
  if (!rule.generated) return rule.value
  try {
    return generators[rule.generator](inputs, rule.args)
  } catch (cause) {
    throw new Error(
      `${where}: generator "${rule.generator}": ${cause.message}`,
      { cause },
    )
  }
}
