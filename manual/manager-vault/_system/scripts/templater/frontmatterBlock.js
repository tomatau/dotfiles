const PREPARE_FRONTMATTER = '_system/scripts/frontmatter/prepareFrontmatter.js'

// A new note's frontmatter block, fenced and ready to write. An empty field is
// written as a bare key rather than `null`, as the templates always have.
module.exports = async function frontmatterBlock(
  tp,
  vault,
  contentType,
  values,
) {
  const prepareFrontmatter = await loadModule(vault, PREPARE_FRONTMATTER)
  const frontmatter = await prepareFrontmatter(tp, contentType, values, path =>
    loadModule(vault, path),
  )
  const lines = Object.entries(frontmatter).map(([key, value]) =>
    value === null
      ? `${key}:`
      : tp.obsidian.stringifyYaml({ [key]: value }).trimEnd(),
  )
  return ['---', ...lines, '---'].join('\n')
}

// A module from the vault that exports one function. Templater exposes only the
// files in its user scripts folder, so internal modules load this way instead.
async function loadModule(vault, path) {
  const file = vault.getFileByPath(path)
  if (!file) throw new Error(`no module at ${path}`)
  const module = { exports: {} }
  try {
    new Function('module', 'exports', await vault.read(file))(
      module,
      module.exports,
    )
  } catch (cause) {
    throw new Error(`cannot load ${path}: ${cause.message}`, { cause })
  }
  if (typeof module.exports !== 'function') {
    throw new Error(
      `${path} exports ${typeof module.exports}, expected a function`,
    )
  }
  return module.exports
}
