const PROJECTS = 'projects'
const SECTION_TEMPLATES = '_system/templates/bases'
const PROJECT_TYPES = ['management']

const addProjectSection = async ({ app, quickAddApi, obsidian }) => {
  const { vault } = app
  const project = await chooseProject(app, quickAddApi)
  if (!project) return

  const overview = await vault.read(project.note)
  const { files } = await vault.adapter.list(SECTION_TEMPLATES)
  const sections = files
    .filter(path => path.endsWith('.base'))
    .map(path => path.split('/').at(-1).slice(0, -'.base'.length))
    .sort()
  const missing = sections.filter(
    section =>
      !overview.includes(sectionLink(project.path, section)) ||
      !vault.getAbstractFileByPath(
        `${project.path}/${section}/${section}.base`,
      ),
  )
  if (!missing.length)
    return new obsidian.Notice(`${project.name} already has every section.`)

  const section = await quickAddApi.suggester(missing, missing)
  if (!section) return

  const folder = `${project.path}/${section}`
  if (!vault.getAbstractFileByPath(folder)) await vault.createFolder(folder)
  const base = await ensureSectionBase(vault, folder, section)
  const hasPreview = obsidian
    .parseYaml(await vault.read(base))
    .views?.some(view => view.name === 'Preview')
  const basePath = `${folder}/${section}.base`
  const preview = hasPreview ? `\n\n![[${basePath}#Preview]]` : ''
  const link = sectionLink(project.path, section)
  await vault.process(project.note, text =>
    text.includes(link)
      ? text
      : `${text.trimEnd()}\n\n## ${link}${preview}\n`,
  )
  new obsidian.Notice(`Added ${section} to ${project.name}.`)
}

const ensureSectionBase = async (vault, folder, section) => {
  const path = `${folder}/${section}.base`
  const existing = vault.getAbstractFileByPath(path)
  if (existing) return existing

  const template = await vault.adapter.read(
    `${SECTION_TEMPLATES}/${section}.base`,
  )
  const content = template.replaceAll('{{folder}}', () => folder)
  return vault.create(path, content)
}

const sectionLink = (projectPath, section) => {
  const label = section[0].toUpperCase() + section.slice(1)
  return `[[${projectPath}/${section}/${section}.base|${label}]]`
}

const chooseProject = async (app, quickAddApi) => {
  const root = app.vault.getAbstractFileByPath(PROJECTS)
  const projects = root.children
    .filter(folder => folder.children)
    .map(folder => {
      const note = app.vault.getAbstractFileByPath(
        `${folder.path}/${folder.name}.md`,
      )
      const frontmatter =
        note && app.metadataCache.getFileCache(note)?.frontmatter
      return {
        name: folder.name,
        path: folder.path,
        type: frontmatter?.project_type,
        note,
      }
    })
    .filter(project => PROJECT_TYPES.includes(project.type))
    .sort((a, b) => a.name.localeCompare(b.name))
  return quickAddApi.suggester(
    projects.map(project => `${project.name} (${project.type})`),
    projects,
  )
}

module.exports = addProjectSection
