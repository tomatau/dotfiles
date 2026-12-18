<%*
const name = tp.file.title
const folder = `projects/${name}`
if (!app.vault.getAbstractFileByPath(folder)) await app.vault.createFolder(folder)
const project = await tp.user.contentType(tp, app.vault, 'management-project')
tR += await tp.user.frontmatterBlock(tp, app.vault, project)
const overview = await tp.user.createProjectSections(tp, app.vault, project)
%>
# [[<% name %>]]

<%* tR += overview %>
