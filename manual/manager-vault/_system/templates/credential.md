<% "---" %>
type: credential
date_created: <% tp.date.now("YYYY-MM-DDTHH:mm") %>
service:
credential_type:
used_by:
provider:
expires:
aliases:
tags:
  - records
  - credential
<% "---" %><%*
if (tp.file.folder(true) !== "records/credentials") {
  await tp.file.move(`/records/credentials/${tp.file.title}`)
}
%>
# [[<% tp.file.title %>]]

Password manager entry: _Record the entry name, not the secret._
