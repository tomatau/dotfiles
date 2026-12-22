<%*
const projectOption = await tp.user.contentType(tp, app.vault, 'project-option')
tR += await tp.user.frontmatterBlock(tp, app.vault, projectOption)
tR += await tp.user.bodyBlock(tp, app.vault, projectOption)
%>
