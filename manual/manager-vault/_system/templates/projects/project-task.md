<%*
const projectTask = await tp.user.contentType(tp, app.vault, 'project-task')
tR += await tp.user.frontmatterBlock(tp, app.vault, projectTask)
tR += await tp.user.bodyBlock(tp, app.vault, projectTask)
%>
