// The keywords that fill a field when a note is created. An owned field is the
// content type's alone, so the caller must leave it out. A generated rule names
// a generator module rather than giving the value itself. An optional field is
// left out of the note unless the caller supplies it.
const KEYWORDS = {
  'const': { owned: true, generated: false },
  'x-generate-const': { owned: true, generated: true },
  'default': { owned: false, generated: false },
  'x-generate-default': { owned: false, generated: true },
  'x-optional': { owned: false, generated: false, optional: true },
}

// Each property's creation rule, or null when the caller or writer fills it.
module.exports = function creationRules({ id, path, definition }) {
  const properties = definition?.schema?.properties
  if (typeof properties !== 'object' || properties === null) {
    throw new Error(`${path}: expected schema.properties to be a mapping`)
  }
  return Object.fromEntries(
    Object.entries(properties).map(([name, schema]) => [
      name,
      creationRule(`${id}.${name}`, schema),
    ]),
  )
}

function creationRule(where, schema) {
  const keywords = Object.keys(KEYWORDS).filter(keyword =>
    Object.hasOwn(schema, keyword),
  )
  if (keywords.length > 1)
    throw new Error(`${where}: declares ${keywords.join(' and ')}; keep one`)
  const [keyword] = keywords
  if (!keyword) return null
  const rule = { ...KEYWORDS[keyword], keyword, value: schema[keyword] }
  if (rule.optional && rule.value !== true)
    throw new Error(`${where}: x-optional must be true`)
  return rule.generated
    ? { ...rule, ...generatorCall(where, keyword, rule.value) }
    : rule
}

// A generator is named alone, or as the one key of a mapping to its arguments.
function generatorCall(where, keyword, value) {
  if (typeof value === 'string') return { generator: value }
  const entries =
    typeof value === 'object' && value !== null ? Object.entries(value) : []
  if (entries.length !== 1) {
    throw new Error(
      `${where}: ${keyword} expects a generator name, or one name mapped to its arguments`,
    )
  }
  const [[generator, args]] = entries
  return { generator, args }
}
