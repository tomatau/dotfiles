TABLE
	type
WHERE file.mday = date(this.file.name)
AND file.cday != date(this.file.name)
SORT file.ctime DESC
