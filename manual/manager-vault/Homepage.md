---
type: homepage
date_created:
tags:
  - homepage
---
Today's notes: `="[[daily/" + dateformat(date(today), "yyyy-MM-dd") + "|" + dateformat(date(today), "cccc, d LLL") + "]]"`

- **Tenure**: _`= date(today) - striptime(default(this.date_created, this.file.cday))`_

## Active projects
![[projects.base#Active]]

## In progress
```tasks
path regex does not match /^projects\/.*\/tasks\//
not done
status.type is IN_PROGRESS
description regex does not match /^$/i
tags do not include #waiting-for
hide created date
```

## My tasks
```tasks
path regex does not match /^projects\/.*\/tasks\//
not done
status.type is not IN_PROGRESS
description regex does not match /^$/i
tags do not include #waiting-for
hide created date
sort by priority
```

## Upcoming meetings
```dataview
TABLE WITHOUT ID
	link(file.link, label) as "Meeting",
	dateformat(date(on), "ccc d LLL - HH:mma") as "At",
	with as "With"
FROM #meeting
WHERE contains(type, "meeting")
AND date(on) >= date(now)
SORT date(on) ASC
```

## Done Today
```tasks
path regex does not match /^projects\/.*\/tasks\//
done on today
group by filename
hide backlink
```

## Waiting for
```tasks
path regex does not match /^projects\/.*\/tasks\//
not done
description regex does not match /^$/i
tags include #waiting-for
hide created date
```
