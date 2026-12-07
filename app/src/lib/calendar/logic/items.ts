import { formatIsoDate, parseIsoDate } from "./dates";
import type { Range } from "./period";

export type CalendarItem = {
	id: string;
	layer: string;
	start: string; // "2026-11-05T10:00", local time
	end: string; // exclusive; "2026-11-06T00:00" means "until midnight"
	label: string;
	kind: string; // e.g. the appointment type, or "planned" / "worked"
	allDay?: boolean;
};

const timePattern = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})$/;

export function isTime(value: string): boolean {
	const match = timePattern.exec(value);
	if (!match) return false;

	const [, date, hour, minute] = match;
	return formatIsoDate(parseIsoDate(date)) === date && Number(hour) < 24 && Number(minute) < 60;
}

export function isValidItem(item: CalendarItem): boolean {
	return isTime(item.start) && isTime(item.end) && item.start < item.end;
}

function toTime(date: Date): string {
	return `${formatIsoDate(date)}T00:00`;
}

export function itemsInRange(items: CalendarItem[], range: Range): CalendarItem[] {
	const rangeStart = toTime(range.start);
	const rangeEnd = toTime(range.end);

	if (rangeStart >= rangeEnd) return [];

	return items.filter((item) => item.end > rangeStart && item.start < rangeEnd);
}

// After splitByDay, an end on a later date can only mean midnight, so it is shown as 24:00
export function formatTimeRange(segment: CalendarItem): string {
	if (segment.allDay) return "Hele dagen";

	const start = segment.start.slice(11, 16);
	const end = segment.end.slice(0, 10) > segment.start.slice(0, 10) ? "24:00" : segment.end.slice(11, 16);

	return `${start}–${end}`;
}

export function formatTimeStart(segment: CalendarItem): string {
	if (segment.allDay) return "Hele dagen";

	const start = segment.start.slice(11, 16);
	
	return `${start}`;
}

export function groupByDay(items: CalendarItem[]): Map<string, CalendarItem[]> {
	const byDay = new Map<string, CalendarItem[]>();

	for (const segment of items.flatMap(splitByDay)) {
		const day = segment.start.slice(0, 10);
		const itemsOnDay = byDay.get(day) ?? [];

		itemsOnDay.push(segment);
		byDay.set(day, itemsOnDay);
	}

	return byDay;
}

export function splitByDay(item: CalendarItem): CalendarItem[] {
	const segments: CalendarItem[] = [];
	let start = item.start;

	while (start < item.end) {
		const day = parseIsoDate(start.slice(0, 10));
		const nextMidnight = toTime(new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1));

		// biome-ignore lint/complexity/useMathMinMax: comparing time strings, Math.min would return NaN
		const end = item.end < nextMidnight ? item.end : nextMidnight;

		if (end <= start) return [];

		segments.push({ ...item, start, end });
		start = end;
	}

	return segments;
}
