<%*
const project = tp.user.segmentsUnder(tp, 'projects')[0]
const projectPhase = await tp.user.contentType(tp, app.vault, 'project-phase')
tR += await tp.user.frontmatterBlock(tp, app.vault, projectPhase, {
  project: project ? `[[${project}]]` : null,
})
%>
# [[<% tp.file.title %>]]

## Evidence
-
