<%*
const [person] = tp.user.segmentsUnder(tp, 'records/people')
const profile = `records/people/${person}/${person}`
if (!person || !app.vault.getAbstractFileByPath(`${profile}.md`)) {
  throw new Error("Create a bump inside a person's folder.")
}
const period = await tp.system.prompt('Review period?', '', true)
const sizes = ['minor', 'major']
const size = await tp.system.suggester(sizes, sizes, true, 'Size?')
const folder = `records/people/${person}/bumps`
if (!app.vault.getAbstractFileByPath(folder))
  await app.vault.createFolder(folder)
if (tp.file.folder(true) !== folder)
  await tp.file.move(`/${folder}/${tp.file.title}`)
const contentType = await tp.user.contentType(tp, app.vault, 'bump')
tR += await tp.user.frontmatterBlock(tp, app.vault, contentType, {
  person: `[[${profile}]]`,
  period: period.trim(),
  size,
})
tR += await tp.user.bodyBlock(tp, app.vault, contentType)
%>
