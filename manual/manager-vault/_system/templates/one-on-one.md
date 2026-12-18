<%*
const folder = tp.file.folder(true)
const folderNote = app.vault.getAbstractFileByPath(`${folder}/${tp.file.folder(false)}.md`)
const person = folderNote && app.metadataCache.getFileCache(folderNote)?.frontmatter?.person
if (!person) throw new Error(`Missing person link on the folder note in ${folder}.`)

const today = tp.date.now("YYYY-MM-DD")
if (tp.file.title !== today) {
  if (app.vault.getAbstractFileByPath(`${folder}/${today}.md`)) {
    throw new Error(`A 1:1 already exists for ${today} in ${folder}.`)
  }
  await tp.file.rename(today)
}
const previous = folderNote.parent.children
  .map(file => file.name)
  .filter(name => /^\d{4}-\d{2}-\d{2}\.md$/.test(name) && name < `${today}.md`)
  .sort().pop()
-%>
<%*
const contentType = await tp.user.contentType(tp, app.vault, 'one-on-one')
tR += await tp.user.frontmatterBlock(tp, app.vault, contentType, { person })
%>
# [[<% today %>]]
<% previous ? `[[${folder}/${previous.slice(0, -3)}]]` : "-" %> << last one on one

## Previous actions

```dataviewjs
await dv.view("/_system/scripts/views/renderOneOnOne", "previous")
```

## Prep


## Notes
-

## Summary


## Actions

- [ ]
