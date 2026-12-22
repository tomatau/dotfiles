module.exports = async (tp, vault, { definition }) => {
  const title = tp.file.title
  const root = `${definition.collection}/${title}`
  const folders = []
  const files = []

  for (const [name, subcollection] of Object.entries(
    definition.layout.subcollections,
  )) {
    const folder = `${root}/${pathSegment(name)}`
    folders.push(folder)
    for (const [filename, { template }] of Object.entries(
      subcollection.files ?? {},
    )) {
      const relative = `${name}/${pathSegment(filename)}`
      const destination = `${root}/${relative}`
      const existing = vault.getAbstractFileByPath(destination)
      let contents
      if (!existing) {
        const source = vault.getFileByPath(template)
        if (!source) throw new Error(`Missing layout template: ${template}`)
        contents = (await vault.read(source)).replaceAll('{{folder}}', () => folder)
      }
      files.push({ destination, existing, contents })
    }
  }

  await tp.file.move(`/${root}/${title}`)
  for (const folder of folders) {
    if (!vault.getAbstractFileByPath(folder)) await vault.createFolder(folder)
  }
  for (const file of files) {
    if (!file.existing) await vault.create(file.destination, file.contents)
  }
}

function pathSegment(name) {
  if (!name || name === '.' || name === '..' || /[/\\]/.test(name)) {
    throw new Error(`Invalid layout path segment: ${name}`)
  }
  return name
}
