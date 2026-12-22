<%*
const credential = await tp.user.contentType(tp, app.vault, 'credential')
tR += await tp.user.frontmatterBlock(tp, app.vault, credential)
tR += await tp.user.bodyBlock(tp, app.vault, credential)
await tp.user.fileIntoCollection(tp, credential)
%>
