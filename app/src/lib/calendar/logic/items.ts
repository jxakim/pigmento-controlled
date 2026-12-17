import { blockedTimeType } from "../appointmentTypes";
import { formatIsoDate, parseIsoDate } from "./dates";
import type { Range } from "./period";

export type LayerId = "appointments" | "workHours" | "notificationDays";

export type CalendarItem = {
	id: string;
	layer: LayerId;
	start: string; // "2026-11-05T10:00", local time
	end: string; // exclusive; "2026-11-06T00:00" means "until midnight"
	label: string;
	kind: string; // e.g. the appointment type, or "planned" / "worked"
	allDay?: boolean;
	continued?: boolean; // set by splitByDay on every segment after the first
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

export function formatWorkHours(segments: CalendarItem[]): string {
	const shifts = getItemsInLayer(segments, "workHours");
	if (shifts.length === 0) return "Ingen arbeidstid planlagt";

	return shifts.map((shift) => `${shift.label} ${formatTimeRange(shift)}`).join(" · ");
}

// After splitByDay, an end on a later date can only mean midnight, so it is shown as 24:00
function formatEnd(segment: CalendarItem): string {
	return segment.end.slice(0, 10) > segment.start.slice(0, 10) ? "24:00" : segment.end.slice(11, 16);
}

// "11 t" or "8,5 t"
export function formatDuration(segment: CalendarItem): string {
	const minutes = (time: string) => {
		const [hour, minute] = time.split(":").map(Number);
		return hour * 60 + minute;
	};
	const hours = (minutes(formatEnd(segment)) - minutes(segment.start.slice(11, 16))) / 60;

	return `${hours.toLocaleString("nb-NO", { maximumFractionDigits: 1 })} t`;
}

export function getItemsInLayer(items: CalendarItem[], layer: LayerId): CalendarItem[] {
	return items.filter((item) => item.layer === layer);
}

export function getItemsOutsideLayer(items: CalendarItem[], layer: LayerId): CalendarItem[] {
	return items.filter((item) => item.layer !== layer);
}

export function getItemsOnDay(itemsByDay: Map<string, CalendarItem[]>, day: Date): CalendarItem[] {
	return itemsByDay.get(formatIsoDate(day)) ?? [];
}

export function getAppointmentsOnDay(itemsByDay: Map<string, CalendarItem[]>, day: Date): CalendarItem[] {
	return getItemsInLayer(getItemsOnDay(itemsByDay, day), "appointments");
}

export function describeDayStatus(appointments: CalendarItem[]): string {
	const bookedCount = appointments.filter((appointment) => appointment.kind !== blockedTimeType).length;

	if (bookedCount > 0) return `${bookedCount} ${bookedCount === 1 ? "avtale" : "avtaler"}`;
	return appointments.length > 0 ? "Blokkert" : "Ledig";
}

export function describeItems(items: CalendarItem[]): string | undefined {
	if (items.length === 0) return undefined;

	const count = `${items.length} ${items.length === 1 ? "oppføring" : "oppføringer"}`;
	return `${count}: ${items.map((item) => item.label).join(", ")}`;
}

export function formatTimeRange(segment: CalendarItem): string {
	if (segment.allDay) return "Hele dagen";

	return `${segment.start.slice(11, 16)}–${formatEnd(segment)}`;
}

// A segment continuing from the day before shows its end, so it doesn't read as a new item starting at 00:00
export function formatTimeStart(segment: CalendarItem): string {
	if (segment.allDay) return "Hele dagen";
	if (!segment.continued) return segment.start.slice(11, 16);

	const end = formatEnd(segment);
	return end === "24:00" ? "Hele dagen" : `til ${end}`;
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

		segments.push(start === item.start ? { ...item, start, end } : { ...item, start, end, continued: true });
		start = end;
	}

	return segments;
}
