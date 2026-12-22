const PREPARE_FRONTMATTER = '_system/scripts/frontmatter/prepareFrontmatter.js'

// A new note's frontmatter block, fenced and ready to write. An empty field is
// written as a bare key rather than `null`, as the templates always have.
module.exports = async function frontmatterBlock(
  tp,
  vault,
  contentType,
  values,
) {
  const load = path => tp.user.loadModule(vault, path)
  const prepareFrontmatter = await load(PREPARE_FRONTMATTER)
  const frontmatter = await prepareFrontmatter(tp, contentType, values, load)
  const lines = Object.entries(frontmatter).map(([key, value]) =>
    value === null
      ? `${key}:`
      : tp.obsidian.stringifyYaml({ [key]: value }).trimEnd(),
  )
  return ['---', ...lines, '---'].join('\n')
}
