// Moves a new note into its content type's collection, leaving it alone when it
// is already there. Templater fires folder templates on creation, so a note may
// arrive either way.
module.exports = async function fileIntoCollection(tp, { path, definition }) {
  const folder = definition?.collection
  if (typeof folder !== 'string')
    throw new Error(`${path}: expected collection to be a folder path`)
  if (tp.file.path(true).startsWith(`${folder}/`)) return false

  await tp.file.move(`/${folder}/${tp.file.title}`)
  return true
}
