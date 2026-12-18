<%*
const contentType = await tp.user.contentType(tp, app.vault, 'daily')
tR += await tp.user.frontmatterBlock(tp, app.vault, contentType)
%><% await tp.file.move('/daily/' + tp.file.title) %>
# [[ <% tp.file.title %> ]]
<< [[daily/<% tp.date.now("YYYY-MM-DD", -1, tp.file.title, "YYYY-MM-DD") %>]] [[Homepage|🍅]] [[daily/<% tp.date.now("YYYY-MM-DD", 1, tp.file.title, "YYYY-MM-DD") %>]] >>
## `=dateformat(date(this.file.name), "cccc, MMMM d")`

<% tp.web.daily_quote() %>

## **Recap**:


## **Priorities**:


## **Notes**


## Tasks due
```tasks
(due on or before {{query.file.filename}}) \
OR (scheduled on or before {{query.file.filename}})
not done
(has due date) OR (has scheduled date)
status.type is IN_PROGRESS
group by filename
hide backlink
```

## New tasks

## Meetings
`$=dv.execute(await dv.io.load("/_system/queries/daily-meetings.sql"))`

## Misc

> [!success]- **Tasks done**
> ```tasks
> done on {{query.file.filename}}
> group by filename
> hide backlink
> ```

> [!example]- **Files created**
> `$=dv.execute(await dv.io.load("/_system/queries/files-created-daily.sql"))`

> [!example]- **Files updated**
> `$=dv.execute(await dv.io.load("/_system/queries/files-updated-daily.sql"))`
