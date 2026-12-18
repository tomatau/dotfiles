// The base tags, then a tag for the folder the note sits in under root, such as
// its project or company. A note outside root gets the base tags alone.
module.exports = function folderTags(
  { segmentsUnder, slug },
  { root, base = [] } = {},
) {
  if (typeof root !== 'string')
    throw new Error('folder-tags needs a root folder')
  const [folder] = segmentsUnder(root)
  return folder ? [...base, slug(folder)] : [...base]
}
