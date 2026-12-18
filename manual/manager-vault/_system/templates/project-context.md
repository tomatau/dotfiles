<%*
const projectContext = await tp.user.contentType(tp, app.vault, 'project-context')
tR += await tp.user.frontmatterBlock(tp, app.vault, projectContext)
%>
# [[<% tp.file.title %>]]
