<%*
const project = tp.user.segmentsUnder(tp, 'projects')[0]
const projectPhase = await tp.user.contentType(tp, app.vault, 'project-phase')
tR += await tp.user.frontmatterBlock(tp, app.vault, projectPhase, {
  project: project ? `[[${project}]]` : null,
})
tR += await tp.user.bodyBlock(tp, app.vault, projectPhase)
%>
