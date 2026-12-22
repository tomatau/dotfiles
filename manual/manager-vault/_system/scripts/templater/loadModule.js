// A module from the vault that exports one function. Templater exposes only the
// files in its user scripts folder, so internal modules load this way instead.
module.exports = async function loadModule(vault, path) {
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
