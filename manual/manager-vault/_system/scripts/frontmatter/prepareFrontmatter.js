const CREATION_RULES = '_system/scripts/frontmatter/creationRules.js'
const GENERATOR_CALL = '_system/scripts/content/generatorCall.js'
const GENERATOR_INPUTS = '_system/scripts/content/generatorInputs.js'
const LOAD_GENERATORS = '_system/scripts/content/loadGenerators.js'

// A new note's frontmatter, from its content type. A field with no value stays
// empty for the writer to complete, as the templates always have.
module.exports = async function prepareFrontmatter(
  tp,
  contentType,
  values = {},
  loadModule,
) {
  const generatorCall = await loadModule(GENERATOR_CALL)
  const rules = (await loadModule(CREATION_RULES))(contentType, generatorCall)
  const calls = Object.entries(rules)
    .filter(([, rule]) => rule?.generated)
    .map(([name, rule]) => ({
      where: `${contentType.id}.${name}`,
      generator: rule.generator,
    }))
  const generators = await (
    await loadModule(LOAD_GENERATORS)
  )(calls, loadModule)
  const inputs = await (
    await loadModule(GENERATOR_INPUTS)
  )(tp, contentType, loadModule)
  return assemble(contentType.id, rules, { generators, inputs, values })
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
