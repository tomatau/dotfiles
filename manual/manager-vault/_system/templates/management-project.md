<%*
const name = tp.file.title
const folder = `projects/${name}`
const board = tp.obsidian.parseYaml(
  await app.vault.adapter.read("_system/templates/management-board.base")
)
board.views = board.views.filter(view => view.name === "Context" || view.name === "Phases")

if (!app.vault.getAbstractFileByPath(folder)) await app.vault.createFolder(folder)
await tp.file.move(`/${folder}/${name}`)
for (const view of board.views) {
  const path = `${folder}/${view.name.toLowerCase()}`
  if (!app.vault.getAbstractFileByPath(path)) await app.vault.createFolder(path)
}
const boardPath = `${folder}/board.base`
if (!app.vault.getAbstractFileByPath(boardPath)) {
  await app.vault.create(boardPath, tp.obsidian.stringifyYaml(board))
}
-%>
<% "---" %>
type: project
date_created: <% tp.date.now("YYYY-MM-DDTHH:mm") %>
project_type: management
status: Active
description:
tags:
  - project
<% "---" %>
# [[<% name %>]]

![[./board.base]]
