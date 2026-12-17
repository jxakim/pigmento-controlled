import { describe, expect, it } from "vitest";
import { formatIsoDate, parseIsoDate } from "../lib/calendar/logic/dates";
import {
	formatCompact,
	formatDay,
	formatDayLabel,
	formatMonthWeeks,
	formatTitle,
	formatWeeks,
	getKey,
	getParent,
	getRange,
	isLevel,
	type Level,
	move,
	type Period,
	selectDay,
} from "../lib/calendar/logic/period";

function period(level: Level, date: string): Period {
	return { level, date: parseIsoDate(date) };
}

function range(p: Period): string {
	const { start, end } = getRange(p);
	return `${formatIsoDate(start)} ${formatIsoDate(end)}`;
}

describe("isLevel", () => {
	it.each(["year", "month", "week", "day"])("accepts %s", (value) => {
		expect(isLevel(value)).toBe(true);
	});

	it.each(["pigmento", "Day", "", null])("rejects %s", (value) => {
		expect(isLevel(value)).toBe(false);
	});
});

describe("getRange", () => {
	it.each([
		["a day", period("day", "2026-11-05"), "2026-11-05 2026-11-06"],
		["a week from a Thursday", period("week", "2026-11-05"), "2026-11-02 2026-11-09"],
		["a week from a Monday", period("week", "2026-11-02"), "2026-11-02 2026-11-09"],
		["a week from a Sunday", period("week", "2026-11-08"), "2026-11-02 2026-11-09"],
		["the week with the clock change", period("week", "2026-10-25"), "2026-10-19 2026-10-26"],
		["a week that crosses the new year", period("week", "2027-01-01"), "2026-12-28 2027-01-04"],
		["a month", period("month", "2026-11-17"), "2026-11-01 2026-12-01"],
		["December", period("month", "2026-12-17"), "2026-12-01 2027-01-01"],
		["a year", period("year", "2026-06-15"), "2026-01-01 2027-01-01"],
	])("%s", (_, p, expected) => {
		expect(range(p)).toBe(expected);
	});
});

describe("move", () => {
	it.each([
		["a day forward across a month", period("day", "2026-11-30"), 1, "2026-12-01"],
		["a day back across the clock change", period("day", "2026-10-26"), -1, "2026-10-25"],
		["a week forward across the new year", period("week", "2026-12-28"), 1, "2027-01-04"],
		["a week back", period("week", "2026-11-05"), -1, "2026-10-29"],
		["a month from 31 January", period("month", "2027-01-31"), 1, "2027-02-28"],
		["a month back from 31 March", period("month", "2027-03-31"), -1, "2027-02-28"],
		["a month forward across the new year", period("month", "2026-12-15"), 1, "2027-01-15"],
		["a year from 29 February", period("year", "2028-02-29"), 1, "2029-02-28"],
		["zero steps", period("day", "2026-11-05"), 0, "2026-11-05"],
	])("%s", (_, p, amount, expected) => {
		const moved = move(p, amount);
		expect(moved.level).toBe(p.level);
		expect(formatIsoDate(moved.date)).toBe(expected);
	});
});

describe("selectDay", () => {
	it.each(["month", "week"] as const)("a press on another day selects it and stays in %s", (level) => {
		const selected = selectDay(period(level, "2026-12-02"), parseIsoDate("2026-12-04"));
		expect(selected.level).toBe(level);
		expect(formatIsoDate(selected.date)).toBe("2026-12-04");
	});

	it.each(["month", "week"] as const)("a press on the selected day in %s opens it", (level) => {
		const opened = selectDay(period(level, "2026-12-02"), parseIsoDate("2026-12-02"));
		expect(opened.level).toBe("day");
		expect(formatIsoDate(opened.date)).toBe("2026-12-02");
	});
});

describe("getParent", () => {
	it.each([
		["day", "week"],
		["week", "month"],
		["month", "year"],
	] as const)("the parent of %s is %s, on the same date", (level, parent) => {
		const p = period(level, "2026-11-30");
		expect(getParent(p)).toEqual({ level: parent, date: p.date });
	});

	it("a year has no parent", () => {
		expect(getParent(period("year", "2026-11-30"))).toBeUndefined();
	});
});

describe("getKey", () => {
	it.each([
		[period("year", "2026-11-05"), "2026"],
		[period("month", "2026-11-05"), "2026-11"],
		[period("week", "2026-11-05"), "2026-W45"],
		[period("week", "2027-01-01"), "2026-W53"],
		[period("day", "2026-11-05"), "2026-11-05"],
	])("%o → %s", (p, key) => {
		expect(getKey(p)).toBe(key);
	});

	it("gives the same key for every day in a week", () => {
		expect(getKey(period("week", "2026-11-23"))).toBe(getKey(period("week", "2026-11-29")));
	});
});

describe("formatTitle", () => {
	it.each([
		[period("year", "2026-12-01"), "2026"],
		[period("month", "2026-11-05"), "November 2026"],
		[period("week", "2026-11-23"), "23.–29. nov 2026"],
		[period("week", "2026-11-30"), "30. nov – 6. des 2026"],
		[period("week", "2026-12-28"), "28. des 2026 – 3. jan 2027"],
		[period("day", "2026-12-01"), "Tirsdag 1. desember 2026"],
	])("%o → %s", (p, title) => {
		expect(formatTitle(p)).toBe(title);
	});
});

describe("formatDay", () => {
	it.each([
		["2026-12-02", "Onsdag 2. desember"],
		["2027-01-03", "Søndag 3. januar"],
	])("%s → %s", (date, title) => {
		expect(formatDay(parseIsoDate(date))).toBe(title);
	});
});

describe("formatMonthWeeks", () => {
	it.each([
		["a month starting on a Sunday", "2026-11-17", "Uke 44–49"],
		["a month ending in week 53", "2026-12-17", "Uke 49–53"],
		["a month starting in last year's week 53", "2027-01-17", "Uke 53–4"],
		["a month ending in next year's week 1", "2025-12-17", "Uke 49–1"],
	])("%s", (_, date, weeks) => {
		expect(formatMonthWeeks(parseIsoDate(date))).toBe(weeks);
	});
});

describe("formatDayLabel", () => {
	const day = parseIsoDate("2026-12-01");

	it.each([
		[false, undefined, "Tirsdag 1. desember 2026"],
		[true, undefined, "Tirsdag 1. desember 2026. Trykk igjen for å åpne dagen"],
		[false, "1 oppføring: Per Berg", "Tirsdag 1. desember 2026, 1 oppføring: Per Berg"],
		[true, "1 oppføring: Per Berg", "Tirsdag 1. desember 2026, 1 oppføring: Per Berg. Trykk igjen for å åpne dagen"],
	])("selected %s, details %s", (selected, details, label) => {
		expect(formatDayLabel(day, selected, details)).toBe(label);
	});
});

describe("formatWeeks", () => {
	it.each([
		[period("year", "2026-12-01"), undefined],
		[period("month", "2026-12-17"), "Uke 49–53"],
		[period("week", "2026-12-28"), "Uke 53"],
		[period("day", "2027-01-03"), "Uke 53"],
		[period("day", "2027-01-04"), "Uke 1"],
	])("%o → %s", (p, weeks) => {
		expect(formatWeeks(p)).toBe(weeks);
	});
});

describe("formatCompact", () => {
	it.each([
		[period("year", "2026-12-01"), "2026"],
		[period("month", "2026-11-05"), "Nov 2026"],
		[period("week", "2026-11-23"), "Uke 48"],
		[period("week", "2026-12-28"), "Uke 53"],
		[period("day", "2026-12-01"), "Tir 1. des"],
	])("%o → %s", (p, title) => {
		expect(formatCompact(p)).toBe(title);
	});
});
