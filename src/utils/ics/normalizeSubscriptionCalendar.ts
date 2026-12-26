const normalizeCalendarStamps = (content: string): string => {
	// With a calendar timezone, ical-generator 8 writes DTSTAMP in the process's local time.
	return content.replace(
		/^DTSTAMP:(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})(?=\r?$)/gm,
		(line, year, month, day, hour, minute, second) => {
			const stamp = new Date(`${year}-${month}-${day}T${hour}:${minute}:${second}`);
			if (Number.isNaN(stamp.getTime())) return line;
			const utc = stamp.toISOString().replace(/[-:]|\.\d{3}/g, "");
			return `DTSTAMP:${utc}`;
		},
	);
};

export const normalizeSubscriptionCalendar = (content: string): string => {
	const calendar = normalizeCalendarStamps(content).replace(/^METHOD:PUBLISH\r?\n/m, "");
	return calendar.replace(/\r?\n$/, "") + "\r\n";
};
