<%*
const name = tp.file.title
const folder = `records/people/${name}`
const link = `[[${name}]]`
const created = tp.date.now("YYYY-MM-DDTHH:mm")
const relations = ["report", "manager", "teammate"]
const relation = await tp.system.suggester(relations, relations, false, "Relation?")

const companions = {
  goals: `# Goals — ${link}
_Their words and framing. Reviewed periodically; achieved or dropped goals fall to History._

## Current
### Short term
-

### Long term
-

## History
-`,
  feedback: `# Feedback — ${link}
_My read. Growth items and praise resolve and move to Resolved once delivered or addressed._

## Strengths (recognise)
-

## Growth areas (coach)
-

## Resolved
- _none yet_`,
  achievements: `# Achievements — ${link}
_Append-only log of noteworthy work, small and large. Source material for performance reviews — nothing expires here._

-`,
  threads: `# Threads — ${link}
_Open topics, project ideas and things to follow up._

-`,
}

if (!app.vault.getAbstractFileByPath(folder)) await app.vault.createFolder(folder)
await tp.file.move(`/${folder}/${name}`)
if (!app.vault.getAbstractFileByPath(`${folder}/bumps`)) await app.vault.createFolder(`${folder}/bumps`)
for (const [type, body] of Object.entries(companions)) {
  const path = `${folder}/${type}.md`
  if (app.vault.getAbstractFileByPath(path)) continue
  await app.vault.create(path, `---
type: ${type}
date_created: ${created}
person: ${JSON.stringify(link)}
tags:
  - ${type}
  - people
---
${body}
`)
}
-%>
<%*
const personType = await tp.user.contentType(tp, app.vault, 'person')
tR += await tp.user.frontmatterBlock(tp, app.vault, personType, {
  date_created: created,
  relation: relation ?? null,
})
%>
# <% link %>

## Background & context
-

## Working preferences
_First 1:1 — ask: communication & feedback style, meeting cadence, sharing notes and actions._
-

```dataviewjs
await dv.view("/_system/scripts/views/renderSubtopics");
```

## Impressiveness
![[projects/phases.base#My phases]]

## Bumps
![[projects/bumps.base#My bumps]]

## Upcoming meetings
```dataviewjs
dv.execute(await dv.io.load("/_system/queries/upcoming-meetings.sql"));
```

## Past meetings
```dataviewjs
dv.execute(await dv.io.load("/_system/queries/past-meetings.sql"));
```
