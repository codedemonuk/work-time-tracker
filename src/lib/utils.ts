export interface TimeEntry {
	id: string;
	date: string;
	startTime: string;
	endTime: string;
	hours: string;
}

/**
 * Creates a unique id for a new time entry.
 *
 * `Date.now()` was the previous choice, but two entries created within the
 * same millisecond would share a key and silently overwrite each other in
 * IndexedDB. UUIDs are unique by construction (requires a secure context,
 * which the app always runs in).
 */
export function createId(): string {
	return crypto.randomUUID();
}

/**
 * Parses a 'YYYY-MM-DD' string as local midnight.
 *
 * A bare 'YYYY-MM-DD' string is interpreted by `Date` as UTC midnight, which
 * would shift the calendar day — and with it any local getter such as
 * `getDay()` — in timezones west of UTC. The time component forces a local
 * parse so the date's local fields always match the string.
 */
export function parseLocalDate(dateStr: string): Date {
	return new Date(`${dateStr}T00:00:00`);
}

/**
 * Formats a `Date` as a local 'YYYY-MM-DD' string with zero-padded month and day.
 */
export function toIsoDate(date: Date): string {
	const year = date.getFullYear();
	const month = String(date.getMonth() + 1).padStart(2, '0');
	const day = String(date.getDate()).padStart(2, '0');
	return `${year}-${month}-${day}`;
}

export function formatDate(dateString: string): string {
	const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'short', day: 'numeric' };
	return parseLocalDate(dateString).toLocaleDateString(undefined, options);
}

export function getNextWeekdayDate(inputDateStr: string): string {
	const nextDay = parseLocalDate(inputDateStr);

	// Advance one day at a time until a weekday (Monday=1 ... Friday=5) is reached.
	do {
		nextDay.setDate(nextDay.getDate() + 1);
	} while (nextDay.getDay() === 0 || nextDay.getDay() === 6);

	return toIsoDate(nextDay);
}

export function getFirstWeekdayOfMonth( now: Date): string {
	const year = now.getFullYear();
	const month = now.getMonth();

	// Start from the 1st of the current month
	const firstDay = new Date(year, month, 1);

	// If the 1st is a weekend, find the next Monday
	let currentDate = new Date(firstDay);

	// Keep advancing until we hit a weekday (Monday=1, Tuesday=2, ..., Friday=5)
	while (currentDate.getDay() === 0 || currentDate.getDay() === 6) {
		currentDate.setDate(currentDate.getDate() + 1);
	}

	return toIsoDate(currentDate);
}

export function calculateHours(dateStr: string, start: string, end: string): string {
	const startDate = new Date(`${dateStr}T${start}`);
	const endDate = new Date(`${dateStr}T${end}`);
	const diffMs = endDate.getTime() - startDate.getTime();
	const hours = Math.floor(diffMs / (1000 * 60 * 60));
	const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
	return `${hours}h ${minutes}m`;
}

export function calculateTotalHours(entries: TimeEntry[]): string {
	let totalMs = 0;
	entries.forEach((entry: TimeEntry) => {
		const start = new Date(`${entry.date}T${entry.startTime}`);
		const end = new Date(`${entry.date}T${entry.endTime}`);
		totalMs += end.getTime() - start.getTime();
	});
	const hours = Math.floor(totalMs / (1000 * 60 * 60));
	const minutes = Math.floor((totalMs % (1000 * 60 * 60)) / (1000 * 60));
	return `${hours}h ${minutes}m`;
}
