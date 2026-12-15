TABLE WITHOUT ID
	link(file.link, label) as "Title",
	summary as "Summary",
	striptime(on) as "On",
	durationformat(date(now) - date(on), "y 'y', M 'm', w 'w', d 'd'") as "Ago",
	with as "With"
FROM [[]]
WHERE contains(type, "meeting")
AND contains(with, [[]])
AND date(on) < date(now)
SORT date(on) DESC
