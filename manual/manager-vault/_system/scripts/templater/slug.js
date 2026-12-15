// A folder or title as a tag: lowercase, punctuation collapsed to hyphens.
module.exports = function slug(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}
