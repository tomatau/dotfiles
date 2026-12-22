// An absolute wikilink to a layout subcollection's Base file, for a project
// overview section. The project root is the content type's collection plus
// the note's title, matching createProjectSections.js, so the link comes out
// absolute on every creation path. The heading form links to the Base note
// under its label; the embed form previews it and leads with a newline,
// keeping the blank line between heading and embed.
module.exports = function projectBaseLink(
  { collection, title },
  { sub, label = sub, embed = false } = {},
) {
  if (typeof collection !== 'string' || collection === '')
    throw new Error('project-base-link needs the content type collection')
  if (typeof sub !== 'string' || sub === '')
    throw new Error('project-base-link needs a subcollection name')
  const base = `${collection}/${title}/${sub}/${sub}.base`
  if (embed) return `\n![[${base}#Preview]]`
  return `[[${base}|${label}]]`
}
