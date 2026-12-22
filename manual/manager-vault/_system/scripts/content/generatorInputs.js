const SEGMENTS_UNDER = '_system/scripts/templater/segmentsUnder.js'
const SLUG = '_system/scripts/templater/slug.js'

// What a generator can use, backed by Obsidian and the note's content type.
// Generators get no file access.
module.exports = async function generatorInputs(tp, contentType, loadModule) {
  const segmentsUnder = await loadModule(SEGMENTS_UNDER)
  return {
    title: tp.file.title,
    collection: contentType.definition?.collection,
    formatLocalTime: format => tp.date.now(format),
    segmentsUnder: root => segmentsUnder(tp, root),
    slug: await loadModule(SLUG),
  }
}
