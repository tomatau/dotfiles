// The folders a note sits under, below a root, nearest root first.
// Returns an empty list when the note is not under that root, so a caller can
// destructure without guarding.
module.exports = function segmentsUnder(tp, root) {
  const segments = tp.file.folder(true).split('/')
  const rootSegments = root.split('/')

  const isUnderRoot = rootSegments.every((segment, i) => segments[i] === segment)
  if (!isUnderRoot) return []

  return segments.slice(rootSegments.length)
}
