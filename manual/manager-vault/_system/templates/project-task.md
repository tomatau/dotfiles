<%*
const project = tp.user.segmentsUnder(tp, 'projects')[0]
%><% "---" %>
type: task
date_created: <% tp.date.now('YYYY-MM-DDTHH:mm') %>
status: Todo
phase:
size:
option:
tags:
  - task<%* if (project) { %>
  - <% tp.user.slug(project) %><%* } %>
<% "---" %>
# [[<% tp.file.title %>]]
