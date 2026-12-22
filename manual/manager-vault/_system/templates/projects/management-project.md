<%*
const project = await tp.user.contentType(tp, app.vault, 'management-project')
tR += await tp.user.frontmatterBlock(tp, app.vault, project)
tR += await tp.user.bodyBlock(tp, app.vault, project)
await tp.user.createProjectSections(tp, app.vault, project)
%>
