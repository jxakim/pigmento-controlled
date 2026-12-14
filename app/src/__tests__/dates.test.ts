import { describe, expect, it } from "vitest";
import {
	formatIsoDate,
	getDaysInRange,
	getIsoWeekNumber,
	getMonthGridDays,
	getWeekdayIndexFromMonday,
	getWeekdayName,
	isSameDay,
	parseIsoDate,
} from "../lib/calendar/logic/dates";

describe("getWeekdayIndexFromMonday and getWeekdayName", () => {
	it.each([
		["2026-11-30", 0, "Man"],
		["2026-12-02", 2, "Ons"],
		["2026-12-06", 6, "Søn"],
	])("%s is day %i, %s", (date, index, name) => {
		expect(getWeekdayIndexFromMonday(parseIsoDate(date))).toBe(index);
		expect(getWeekdayName(parseIsoDate(date))).toBe(name);
	});
});

describe("parseIsoDate and formatIsoDate", () => {
	it("parses a date as local midnight", () => {
		const date = parseIsoDate("2026-11-05");
		expect([date.getFullYear(), date.getMonth(), date.getDate(), date.getHours()]).toEqual([2026, 10, 5, 0]);
	});

	it("pads month and day with zeros", () => {
		expect(formatIsoDate(new Date(2026, 0, 5))).toBe("2026-01-05");
	});

	it("round-trips", () => {
		expect(formatIsoDate(parseIsoDate("2026-12-31"))).toBe("2026-12-31");
	});
});

describe("isSameDay", () => {
	it("ignores the time of day", () => {
		expect(isSameDay(new Date(2026, 10, 5, 8), new Date(2026, 10, 5, 23))).toBe(true);
	});

	it("is false for different days and for undefined", () => {
		expect(isSameDay(new Date(2026, 10, 5), new Date(2026, 10, 6))).toBe(false);
		expect(isSameDay(undefined, new Date(2026, 10, 5))).toBe(false);
	});
});

describe("getDaysInRange", () => {
	it("excludes the end, like every range in the calendar", () => {
		const days = getDaysInRange(new Date(2026, 10, 23), new Date(2026, 10, 30));
		expect(days.map(formatIsoDate)).toEqual([
			"2026-11-23",
			"2026-11-24",
			"2026-11-25",
			"2026-11-26",
			"2026-11-27",
			"2026-11-28",
			"2026-11-29",
		]);
	});

	it("gives seven days for the week with the clock change (2026-10-25)", () => {
		const days = getDaysInRange(new Date(2026, 9, 19), new Date(2026, 9, 26));
		expect(days.map(formatIsoDate)).toEqual([
			"2026-10-19",
			"2026-10-20",
			"2026-10-21",
			"2026-10-22",
			"2026-10-23",
			"2026-10-24",
			"2026-10-25",
		]);
	});

	it("is empty for an empty range", () => {
		expect(getDaysInRange(new Date(2026, 10, 5), new Date(2026, 10, 5))).toEqual([]);
	});
});

describe("getMonthGridDays", () => {
	it.each([
		["February 2027, starts on a Monday with 28 days", 2027, 1, 4],
		["June 2026, starts on a Monday", 2026, 5, 5],
		["November 2026, starts on a Sunday", 2026, 10, 6],
	])("%s has %i weeks", (_, year, month, weeks) => {
		expect(getMonthGridDays(year, month)).toHaveLength(weeks * 7);
	});

	it("fills the first week with days from the month before", () => {
		// 1 November 2026 is a Sunday
		const cells = getMonthGridDays(2026, 10);
		expect(formatIsoDate(cells[0])).toBe("2026-10-26");
		expect(formatIsoDate(cells[6])).toBe("2026-11-01");
	});

	it("fills the last weeks with days from the month after", () => {
		const cells = getMonthGridDays(2026, 10);
		expect(formatIsoDate(cells[35])).toBe("2026-11-30");
		expect(formatIsoDate(cells[41])).toBe("2026-12-06");
	});

	it("starts on the 1st when the month starts on a Monday", () => {
		// 1 June 2026 is a Monday
		expect(formatIsoDate(getMonthGridDays(2026, 5)[0])).toBe("2026-06-01");
	});

	it("rolls over into the next year", () => {
		expect(formatIsoDate(getMonthGridDays(2026, 11)[34])).toBe("2027-01-03");
	});
});

describe("getIsoWeekNumber", () => {
	it.each([
		["2026-11-24", 48],
		["2026-12-28", 53], // the week that crosses the new year
		["2027-01-01", 53], // belongs to 2026, because that week's Thursday is 31 Dec
		["2027-01-04", 1], // 4 January is always in week 1
		["2024-12-30", 1], // belongs to 2025
		["2026-10-25", 43], // the clock change, a Sunday
	])("%s is week %i", (date, week) => {
		expect(getIsoWeekNumber(parseIsoDate(date))).toBe(week);
	});
});
