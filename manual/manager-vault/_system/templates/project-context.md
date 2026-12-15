<%*
const project = tp.user.segmentsUnder(tp, 'projects')[0]
%><% "---" %>
type: context
date_created: <% tp.date.now('YYYY-MM-DDTHH:mm') %>
status: Active
phase:
summary:
tags:
  - context<%* if (project) { %>
  - <% tp.user.slug(project) %><%* } %>
<% "---" %>
# [[<% tp.file.title %>]]
