const CONTENT_TYPES = '_system/config/content-types'

// A content type's definition, read from its file. A template loads it once and
// passes it to each helper, which checks the parts it uses and names the file
// when one is missing.
module.exports = async function contentType(tp, vault, id) {
  const path = `${CONTENT_TYPES}/${id}.yml`
  try {
    return {
      id,
      path,
      definition: tp.obsidian.parseYaml(await vault.adapter.read(path)),
    }
  } catch (cause) {
    throw new Error(`${path}: cannot read the content type`, { cause })
  }
}
