const GENERATORS = '_system/generators'

// Loads each generator named in `calls` (`{ where, generator }`) once, wrapping
// failures with the rule location and generator name.
module.exports = async function loadGenerators(calls, loadModule) {
  const generators = {}
  for (const { where, generator } of calls) {
    if (Object.hasOwn(generators, generator)) continue
    try {
      generators[generator] = await loadModule(`${GENERATORS}/${generator}.js`)
    } catch (cause) {
      throw new Error(`${where}: generator "${generator}": ${cause.message}`, {
        cause,
      })
    }
  }
  return generators
}
