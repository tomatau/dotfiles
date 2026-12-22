<%*
const projectIdea = await tp.user.contentType(tp, app.vault, 'project-idea')
tR += await tp.user.frontmatterBlock(tp, app.vault, projectIdea)
tR += await tp.user.bodyBlock(tp, app.vault, projectIdea)
%>
