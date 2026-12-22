const PREPARE_BODY = '_system/scripts/body/prepareBody.js'

// A new note's body, ready to write after the frontmatter. The leading newline
// separates the body from the frontmatter block; the template file's own
// trailing newline ends the note.
module.exports = async function bodyBlock(tp, vault, contentType) {
  const load = path => tp.user.loadModule(vault, path)
  const prepareBody = await load(PREPARE_BODY)
  const body = await prepareBody(tp, contentType, load)
  return `\n${body}`
}
