TABLE WITHOUT ID
	link(file.link, label) as "Title",
	dateformat(date(on), "HH:mma - ccc d LLL") as "At",
	with as "With"
FROM [[]]
WHERE contains(type, "meeting")
AND contains(with, [[]])
AND date(on) >= date(now)
SORT date(on) ASC
