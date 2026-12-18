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
        contents = await vault.read(source)
      }
      files.push({ name, filename, relative, destination, existing, contents })
    }
  }

  await tp.file.move(`/${root}/${title}`)
  for (const folder of folders) {
    if (!vault.getAbstractFileByPath(folder)) await vault.createFolder(folder)
  }
  for (const file of files) {
    if (!file.existing) await vault.create(file.destination, file.contents)
  }

  return files
    .filter(file => file.filename.endsWith('.base'))
    .map(file => {
      const label = file.name[0].toUpperCase() + file.name.slice(1)
      const base = `./${file.relative}`
      return `## [[${base}|${label}]]\n\n![[${base}#Preview]]`
    })
    .join('\n\n')
}

function pathSegment(name) {
  if (!name || name === '.' || name === '..' || /[/\\]/.test(name)) {
    throw new Error(`Invalid layout path segment: ${name}`)
  }
  return name
}
