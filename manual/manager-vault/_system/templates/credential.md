<%*
const credential = await tp.user.contentType(tp, app.vault, 'credential')
tR += await tp.user.frontmatterBlock(tp, app.vault, credential)
await tp.user.fileIntoCollection(tp, credential)
%>
# [[<% tp.file.title %>]]

Password manager entry: _Record the entry name, not the secret._
