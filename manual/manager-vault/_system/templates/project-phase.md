<%*
const project = tp.user.segmentsUnder(tp, 'projects')[0]
%><% "---" %>
type: phase
date_created: <% tp.date.now('YYYY-MM-DDTHH:mm') %>
status: Todo
solution:
tags:
  - phase<%* if (project) { %>
  - <% tp.user.slug(project) %><%* } %>
<% "---" %>
# [[<% tp.file.title %>]]
