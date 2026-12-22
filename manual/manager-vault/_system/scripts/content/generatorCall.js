// A generator is named alone, or as the one key of a mapping to its arguments.
module.exports = function generatorCall(where, keyword, value) {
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
