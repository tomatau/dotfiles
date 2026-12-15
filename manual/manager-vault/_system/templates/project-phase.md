<%*
const project = tp.user.segmentsUnder(tp, 'projects')[0]
%><% "---" %>
type: phase
date_created: <% tp.date.now('YYYY-MM-DDTHH:mm') %>
project: <% project ? JSON.stringify(`[[${project}]]`) : "" %>
period:
status: Todo
solution:
shipped:
lead: []
contributors: []
minor_contributors: []
reviewers: []
architecture_decisions: []
surface_areas: []
risks: []
operational_load: []
cross_teams: []
intensity_reasons: []
tags:
  - phase<%* if (project) { %>
  - <% tp.user.slug(project) %><%* } %>
<% "---" %>
# [[<% tp.file.title %>]]

## Evidence
-
