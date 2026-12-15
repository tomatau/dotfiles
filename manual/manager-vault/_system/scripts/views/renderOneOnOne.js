function renderOneOnOne(section) {
  const current = dv.current()?.file
  if (!current) {
    dv.paragraph("Waiting for Dataview to index this note.")
    return
  }

  const conversations = dv.pages(`"${current.folder}"`)
    .where(page => page.type === "one-on-one")
    .sort(page => page.file.name, "desc")

  if (section === "recent") {
    if (conversations.length) dv.list(conversations.limit(5).map(page => page.file.link))
    else dv.paragraph("No 1 on 1 notes yet.")
    return
  }

  const previous = section === "previous"
  const tasks = conversations
    .where(page => !previous || page.file.name < current.name)
    .file.tasks.where(task => task.text.trim() && (!previous || !task.completed))

  if (tasks.length) dv.taskList(tasks, false)
  else if (previous) dv.paragraph("No open actions from earlier 1 on 1s.")
  else dv.paragraph("No actions recorded yet.")
}

renderOneOnOne(input)
