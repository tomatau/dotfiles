const GENERATOR_CALL = '_system/scripts/content/generatorCall.js'
const GENERATOR_INPUTS = '_system/scripts/content/generatorInputs.js'
const LOAD_GENERATORS = '_system/scripts/content/loadGenerators.js'

// A new note's body, from its content type. Each section renders as a heading
// line, then its content on the following lines. Sections are separated by a
// blank line. The caller adds the leading newline that separates the body from
// the frontmatter, and the trailing newline that ends the file.
module.exports = async function prepareBody(tp, contentType, loadModule) {
  const sections = contentType.definition?.body?.sections
  if (!Array.isArray(sections)) {
    throw new Error(`${contentType.path}: expected body.sections to be a list`)
  }
  const generatorCall = await loadModule(GENERATOR_CALL)
  const parsed = sections.map((section, index) =>
    parseSection(
      `${contentType.id}.body.sections[${index}]`,
      section,
      generatorCall,
    ),
  )
  const calls = parsed.flatMap(section =>
    [section.heading, section.content].filter(part => part?.generator),
  )
  const generators = await (
    await loadModule(LOAD_GENERATORS)
  )(calls, loadModule)
  const inputs = await (
    await loadModule(GENERATOR_INPUTS)
  )(tp, contentType, loadModule)
  return parsed
    .map(section => renderSection(section, generators, inputs))
    .join('\n\n')
}

function parseSection(where, section, generatorCall) {
  if (typeof section !== 'object' || section === null) {
    throw new Error(`${where}: expected a mapping`)
  }
  const level = section.heading?.level
  if (!Number.isInteger(level) || level < 1 || level > 6) {
    throw new Error(`${where}.heading: expected level to be 1..6`)
  }
  const heading = parsePart(`${where}.heading`, section.heading, generatorCall)
  const content = Object.hasOwn(section, 'content')
    ? parsePart(`${where}.content`, section.content, generatorCall)
    : null
  return { level, heading, content }
}

function parsePart(where, rule, generatorCall) {
  if (typeof rule !== 'object' || rule === null) {
    throw new Error(`${where}: expected a mapping`)
  }
  const keywords = ['const', 'x-generate-const'].filter(keyword =>
    Object.hasOwn(rule, keyword),
  )
  if (keywords.length !== 1) {
    throw new Error(
      `${where}: declares ${keywords.join(' and ') || 'no value keyword'}; keep one`,
    )
  }
  if (keywords[0] === 'const') {
    if (typeof rule.const !== 'string') {
      throw new Error(`${where}: const must be a string`)
    }
    return { where, value: rule.const }
  }
  return {
    where,
    ...generatorCall(where, 'x-generate-const', rule['x-generate-const']),
  }
}

function renderSection({ level, heading, content }, generators, inputs) {
  const line = `${'#'.repeat(level)} ${resolvePart(heading, generators, inputs)}`
  return content ? `${line}\n${resolvePart(content, generators, inputs)}` : line
}

function resolvePart(part, generators, inputs) {
  if (!part.generator) return part.value
  let result
  try {
    result = generators[part.generator](inputs, part.args)
  } catch (cause) {
    throw new Error(
      `${part.where}: generator "${part.generator}": ${cause.message}`,
      { cause },
    )
  }
  if (typeof result !== 'string') {
    throw new Error(
      `${part.where}: generator "${part.generator}" returned ${typeof result}, expected a string`,
    )
  }
  return result
}
