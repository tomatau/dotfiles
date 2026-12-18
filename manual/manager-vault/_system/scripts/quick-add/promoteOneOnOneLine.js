const destinations = {
  achievement: { file: "achievements.md", tags: ["achievement", "achievements", "win"] },
  thread: { file: "threads.md", tags: ["thread", "threads"] },
  goal: {
    file: "goals.md",
    tags: ["goal", "goals"],
    sections: [
      { heading: "### Short term", tags: ["short", "short-term"] },
      { heading: "### Long term", tags: ["long", "long-term"] },
    ],
  },
  feedback: {
    file: "feedback.md",
    tags: ["feedback", "fb"],
    sections: [
      { heading: "## Strengths (recognise)", tags: ["strength", "strengths", "praise"] },
      { heading: "## Growth areas (coach)", tags: ["growth", "coach"] },
    ],
  },
}

const tags = Object.values(destinations).flatMap(destination => destination.tags)
const route = new RegExp(`(?:^|\\s)#(?:promote/)?(${tags.join("|")})(?:/([a-z-]+))?(?![\\w/-])`, "i")

async function chooseHeading(sections, section, api) {
  const match = sections.find(item => item.tags.includes(section))
  if (match) return match.heading
  const headings = sections.map(item => item.heading)
  return api.suggester(headings.map(heading => heading.replace(/^#+ /, "")), headings)
}

function insertBullet(content, heading, bullet) {
  const lines = content.split("\n")
  let start = 0
  if (heading) {
    start = lines.findIndex(line => line.trim() === heading) + 1
    if (!start) throw new Error(`Promote: missing heading "${heading}".`)
  }
  let end = start
  while (end < lines.length && (!heading || !/^#{1,6} /.test(lines[end]))) end++
  while (end > start && !lines[end - 1].trim()) end--
  if (lines[end - 1]?.trim() === "-") lines[end - 1] = bullet
  else lines.splice(end, 0, bullet)
  return lines.join("\n")
}

async function promote({ app, quickAddApi, obsidian: { Notice } }, settings) {
  const file = app.workspace.getActiveFile()
  const editor = app.workspace.activeEditor?.editor
  if (!editor || !/^records\/1 on 1s\/[^/]+\/\d{4}-\d{2}-\d{2}\.md$/.test(file?.path)) {
    return new Notice("Promote: open a dated 1:1 note first.")
  }

  const line = editor.getCursor("from").line
  const original = editor.getLine(line)
  if (/(?:^|\s)#promoted\b/i.test(original)) return new Notice("Already promoted.")
  const source = editor.getSelection().trim() || original
  if (source.includes("\n")) return new Notice("Promote one line at a time.")
  const text = source.replace(route, "")
    .replace(/^\s*[-*]\s+(\[.\]\s+)?/, "")
    .replace(/\s*(✅|📅|➕|🛫|⏳|🔁|❌)\s*\d{4}-\d{2}-\d{2}/gu, "")
    .trim()
  if (!text || text === "-") return new Notice("Nothing on this line to promote.")

  const folder = file.parent
  const note = app.vault.getAbstractFileByPath(`${folder.path}/${folder.name}.md`)
  const link = (note && app.metadataCache.getFileCache(note)?.frontmatter?.person)
    ?? app.metadataCache.getFileCache(file)?.frontmatter?.person
  // Reviews can share a profile's basename. Only write to the person's own folder.
  const person = link?.match(/\[\[(?:[^|\]]*\/)?([^|\]]+)/)?.[1]
  if (!person) return new Notice("Promote: missing person link on the 1:1 folder note.")

  const [, tag, section] = source.toLowerCase().match(route) ?? []
  const types = Object.keys(destinations)
  const type = types.find(key => destinations[key].tags.includes(tag))
    || settings?.Destination || await quickAddApi.suggester(types, types)
  if (!type) return
  const { file: filename, sections } = destinations[type]
  const target = app.vault.getAbstractFileByPath(`records/people/${person}/${filename}`)
  if (!target) return new Notice(`Promote: missing ${filename} for ${person}.`)
  const heading = sections && await chooseHeading(sections, section, quickAddApi)
  if (sections && !heading) return

  if (editor.getLine(line) !== original) return new Notice("Line changed. Try again.")
  const stamp = type === "achievement" ? `_${window.moment().format("YYYY-MM")}_ — ` : ""
  const bullet = `- ${stamp}${text} _(from [[${file.path}|${file.basename}]])_`
  await app.vault.process(target, content => insertBullet(content, heading, bullet))
  editor.setLine(line, `${original} #promoted`)
  new Notice(`Promoted to ${person} › ${filename}`)
}

module.exports = {
  entry: promote,
  settings: {
    name: "Promote 1:1 line",
    author: "tomatau",
    options: {
      Destination: {
        type: "dropdown",
        defaultValue: "",
        options: ["", ...Object.keys(destinations)],
      },
    },
  },
}
