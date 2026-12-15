<%*
const [person] = tp.user.segmentsUnder(tp, "records/people")
const profile = `records/people/${person}/${person}`
if (!person || !app.vault.getAbstractFileByPath(`${profile}.md`)) {
  throw new Error("Create a bump inside a person's folder.")
}
const period = await tp.system.prompt("Review period?", "", true)
const sizes = ["minor", "major"]
const size = await tp.system.suggester(sizes, sizes, true, "Size?")
const folder = `records/people/${person}/bumps`
if (!app.vault.getAbstractFileByPath(folder)) await app.vault.createFolder(folder)
if (tp.file.folder(true) !== folder) await tp.file.move(`/${folder}/${tp.file.title}`)
-%>
<% "---" %>
type: bump
date_created: <% tp.date.now("YYYY-MM-DDTHH:mm") %>
person: <% JSON.stringify(`[[${profile}]]`) %>
period: <% JSON.stringify(period.trim()) %>
size: <% size %>
tags:
  - bump
<% "---" %>
# [[<% tp.file.title %>]]

## Evidence
-
