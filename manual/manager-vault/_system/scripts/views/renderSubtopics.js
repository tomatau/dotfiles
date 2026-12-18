function renderSubtopics() {
  const { name, folder } = dv.current().file

  if (folder.endsWith(name)) {
    dv.header(2, 'Subtopics')
    dv.list(
      dv
        .pages(`"${folder}"`)
        .file.where(f => f.folder === folder && f.name !== name)
        .map(f => f.link)
        .sort(f => f)
    )
  }
}

renderSubtopics()
