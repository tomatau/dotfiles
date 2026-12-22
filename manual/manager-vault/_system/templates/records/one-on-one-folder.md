<%*
const people = app.vault.getMarkdownFiles().filter(file =>
  file.parent?.path === `records/people/${file.basename}` &&
  app.metadataCache.getFileCache(file)?.frontmatter?.type === "person"
)
if (!people.length) throw new Error("Create a profile in records/people first.")
const person = await tp.system.suggester(
  people.map(file => file.basename), people, true, "Which person is this 1:1 for?"
)
const aliases = app.metadataCache.getFileCache(person).frontmatter.aliases
const suggested = (Array.isArray(aliases) ? aliases[0] : aliases) || person.basename.split(" ")[0]
const alias = (await tp.system.prompt("1:1 folder name (alias)", suggested, true)).trim()
if (!alias || /[/\\]/.test(alias) || alias === "." || alias === "..") {
  throw new Error("Use a single folder name for the alias.")
}
const folder = `records/1 on 1s/${alias}`
if (app.vault.getAbstractFileByPath(folder)) {
  throw new Error(`${folder} already exists. Choose another alias.`)
}
const base = person.parent.path
await app.vault.createFolder(folder)
await tp.file.move(`/${folder}/${alias}`)
-%>
<%*
const contentType = await tp.user.contentType(tp, app.vault, 'one-on-one-folder')
tR += await tp.user.frontmatterBlock(tp, app.vault, contentType, { person: `[[${person.basename}]]` })
%>
# [[<% alias %>]]

[[<% person.basename %>|profile]] · [[<% base %>/goals|goals]] · [[<% base %>/feedback|feedback]] · [[<% base %>/achievements|achievements]] · [[<% base %>/threads|threads]]

## Recent 1 on 1s
```dataviewjs
await dv.view("/_system/scripts/views/renderOneOnOne", "recent")
```

## Actions history
```dataviewjs
await dv.view("/_system/scripts/views/renderOneOnOne", "history")
```
