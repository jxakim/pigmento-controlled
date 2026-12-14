import { formatIsoDate, getIsoWeekNumber } from "./dates";

export const levels = ["year", "month", "week", "day"] as const;
export type Level = (typeof levels)[number];
export type Period = { level: Level; date: Date };
export type Range = { start: Date; end: Date };

const monthNames = [
	"januar",
	"februar",
	"mars",
	"april",
	"mai",
	"juni",
	"juli",
	"august",
	"september",
	"oktober",
	"november",
	"desember",
];

// Same order as date.getDay(): 0 is Sunday
const weekdayNames = ["søndag", "mandag", "tirsdag", "onsdag", "torsdag", "fredag", "lørdag"];

export function isLevel(value: string | null): value is Level {
	return levels.includes(value as Level);
}

export function getRange({ level, date }: Period): Range {
	const year = date.getFullYear();
	const month = date.getMonth();
	const day = date.getDate();

	switch (level) {
		case "year":
			return {
				start: new Date(year, 0, 1),
				end: new Date(year + 1, 0, 1),
			};

		case "month":
			return {
				start: new Date(year, month, 1),
				end: new Date(year, month + 1, 1),
			};

		case "week": {
			const monday = day - ((date.getDay() + 6) % 7);
			return {
				start: new Date(year, month, monday),
				end: new Date(year, month, monday + 7),
			};
		}

		case "day":
			return {
				start: new Date(year, month, day),
				end: new Date(year, month, day + 1),
			};
	}
}

function addMonths(date: Date, amount: number): Date {
	const year = date.getFullYear();
	const month = date.getMonth() + amount;
	const lastDay = new Date(year, month + 1, 0).getDate();

	return new Date(year, month, Math.min(date.getDate(), lastDay));
}

export function move(period: Period, amount: number): Period {
	const { level, date } = period;
	const year = date.getFullYear();
	const month = date.getMonth();
	const day = date.getDate();

	const next = {
		year: () => addMonths(date, 12 * amount),
		month: () => addMonths(date, amount),
		week: () => new Date(year, month, day + 7 * amount),
		day: () => new Date(year, month, day + amount),
	}[level]();

	return { level, date: next };
}

const parentLevel: Record<Level, Level | undefined> = {
	day: "week",
	week: "month",
	month: "year",
	year: undefined,
};

export function getParent(period: Period): Period | undefined {
	const level = parentLevel[period.level];
	return level && { level, date: period.date };
}

export function getKey({ level, date }: Period): string {
	const dateSplit = formatIsoDate(date).split("-");

	switch (level) {
		case "year":
			return dateSplit[0];
		case "month":
			return `${dateSplit[0]}-${dateSplit[1]}`;
		case "week": {
			const { start } = getRange({ level, date });
			const thursday = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 3);
			const week = String(getIsoWeekNumber(date)).padStart(2, "0");
			return `${thursday.getFullYear()}-W${week}`;
		}
		case "day":
			return formatIsoDate(date);
	}
}

function capitalize(text: string): string {
	return text.charAt(0).toUpperCase() + text.slice(1);
}

// "23.–29. november 2026", "30. november – 6. desember 2026" or across the new year with both years
function formatSpan(first: Date, last: Date): string {
	const dayMonth = (date: Date) => `${date.getDate()}. ${monthNames[date.getMonth()]}`;

	if (first.getFullYear() !== last.getFullYear()) {
		return `${dayMonth(first)} ${first.getFullYear()} – ${dayMonth(last)} ${last.getFullYear()}`;
	}
	if (first.getMonth() !== last.getMonth()) {
		return `${dayMonth(first)} – ${dayMonth(last)} ${last.getFullYear()}`;
	}
	return `${first.getDate()}.–${dayMonth(last)} ${last.getFullYear()}`;
}

function formatCompactSpan(first: Date, last: Date): string {
	const dayMonth = (date: Date) => `${date.getDate()}. ${monthNames[date.getMonth()].slice(0, 3)}`;

	if (first.getMonth() !== last.getMonth()) {
		return `${dayMonth(first)}–${dayMonth(last)}`;
	}
	return `${first.getDate()}.–${dayMonth(last)}`;
}

function lastDay({ end }: Range): Date {
	return new Date(end.getFullYear(), end.getMonth(), end.getDate() - 1);
}

// "Onsdag 2. desember": the day title without the year
export function formatDay(date: Date): string {
	return capitalize(`${weekdayNames[date.getDay()]} ${date.getDate()}. ${monthNames[date.getMonth()]}`);
}

export function formatTitle(period: Period): string {
	const { level, date } = period;
	const year = date.getFullYear();

	switch (level) {
		case "year":
			return String(year);

		case "month":
			return capitalize(`${monthNames[date.getMonth()]} ${year}`);

		case "week": {
			// The week number is in the line above the title (formatWeeks)
			const range = getRange(period);
			return formatSpan(range.start, lastDay(range));
		}

		case "day":
			return `${formatDay(date)} ${year}`;
	}
}

// Narrow desktop: the week's dates shortened. The week number is already in the line above (formatWeeks)
export function formatShortTitle(period: Period): string {
	if (period.level !== "week") return formatTitle(period);

	const range = getRange(period);
	return formatCompactSpan(range.start, lastDay(range));
}

// The weeks in the month's grid. Every day of a week has the same number, so the first and last day of
// the month are enough. Around the new year the numbers restart: January 2027 is "Uke 53–4"
export function formatMonthWeeks(date: Date): string {
	const year = date.getFullYear();
	const month = date.getMonth();
	const first = getIsoWeekNumber(new Date(year, month, 1));
	const last = getIsoWeekNumber(new Date(year, month + 1, 0));

	return `Uke ${first}–${last}`;
}

// The line above the title: the month grid's weeks, or the one week a week or day is in. Nothing for a year
export function formatWeeks({ level, date }: Period): string | undefined {
	switch (level) {
		case "year":
			return undefined;
		case "month":
			return formatMonthWeeks(date);
		case "week":
		case "day":
			return `Uke ${getIsoWeekNumber(date)}`;
	}
}

export function formatCompact(period: Period): string {
	const { level, date } = period;
	const year = date.getFullYear();

	switch (level) {
		case "year":
			return String(year);

		case "month":
			return capitalize(`${monthNames[date.getMonth()].slice(0, 3)} ${year}`);

		case "week": {
			const range = getRange(period);
			return `Uke ${getIsoWeekNumber(date)} · ${formatCompactSpan(range.start, lastDay(range))}`;
		}

		case "day":
			return capitalize(
				`${weekdayNames[date.getDay()].slice(0, 3)} ${date.getDate()}. ${monthNames[date.getMonth()].slice(0, 3)}`,
			);
	}
}
