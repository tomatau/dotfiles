module.exports = async ({ app, quickAddApi, obsidian }) => {
  const { vault, metadataCache } = app
  const projects = vault.getMarkdownFiles()
    .filter(file => file.parent?.path === `projects/${file.basename}` &&
      metadataCache.getFileCache(file)?.frontmatter?.project_type === "management")
    .sort((a, b) => a.basename.localeCompare(b.basename))

  if (!projects.length) return new obsidian.Notice("Create a management project first.")
  const project = await quickAddApi.suggester(projects.map(file => file.basename), projects)
  if (!project) return

  const folder = project.parent.path
  const board = vault.getAbstractFileByPath(`${folder}/board.base`)
  if (!board) return new obsidian.Notice(`No board found in ${folder}.`)

  const template = obsidian.parseYaml(
    await vault.adapter.read("_system/templates/management-board.base")
  )
  const current = obsidian.parseYaml(await vault.read(board))
  const sectionPath = view => `${folder}/${view.name.toLowerCase()}`
  const missing = template.views.filter(view =>
    !vault.getAbstractFileByPath(sectionPath(view)) ||
    !current.views.some(existing => existing.name === view.name)
  )
  if (!missing.length) return new obsidian.Notice(`${project.basename} already has every section.`)

  const section = await quickAddApi.suggester(missing.map(view => view.name), missing)
  if (!section) return

  const path = sectionPath(section)
  if (!vault.getAbstractFileByPath(path)) await vault.createFolder(path)
  await vault.process(board, text => {
    const base = obsidian.parseYaml(text)
    if (base.views.some(view => view.name === section.name)) return text
    base.views.push(section)
    return obsidian.stringifyYaml(base)
  })
  new obsidian.Notice(`Added ${section.name} to ${project.basename}.`)
}
