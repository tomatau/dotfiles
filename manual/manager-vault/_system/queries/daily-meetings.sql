TABLE WITHOUT ID
	link(file.link, label) as "Meeting",
	dateformat(date(on), "HH:mma") as "At",
	with as "With"
FROM #meeting
WHERE contains(type, "meeting")
AND striptime(date(on)) = striptime(date([[]]))
SORT date(on) ASC
