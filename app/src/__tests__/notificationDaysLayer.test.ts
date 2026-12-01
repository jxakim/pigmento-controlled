import { describe, expect, it } from "vitest";
import { createNotificationDaysLayer } from "../lib/calendar/layers/notificationDays";
import { parseIsoDate } from "../lib/calendar/logic/dates";
import { getRange, type Level } from "../lib/calendar/logic/period";
import type { NotificationDay } from "../lib/calendar/notificationDay";

const testDays: NotificationDay[] = [
	{
		id: "clockChange",
		date: "2026-10-25",
		label: "Bestill blekk",
		kind: "normal",
	},
	{
		id: "monday",
		date: "2026-11-30",
		label: "Rengjør utstyr",
		kind: "normal",
	},
	{
		id: "thursday",
		date: "2026-12-03",
		label: "MVA-frist",
		kind: "urgent",
	},
	{
		id: "newYearsEve",
		date: "2026-12-31",
		label: "Årsoppgjør",
		kind: "urgent",
	},
];

const layer = createNotificationDaysLayer(() => testDays);

function rangeFor(level: Level, isoDate: string) {
	return getRange({ level, date: parseIsoDate(isoDate) });
}

// Returns only the ids, so expectations are short and readable
function idsFor(level: Level, isoDate: string): string[] {
	return layer.getItems(rangeFor(level, isoDate)).map((item) => item.id);
}

describe("notification days layer", () => {
	it("returns the markers in a week", () => {
		expect(idsFor("week", "2026-11-30")).toEqual(["monday", "thursday"]);
	});

	it("returns the markers in a month", () => {
		expect(idsFor("month", "2026-12-15")).toEqual(["thursday", "newYearsEve"]);
	});

	it("returns nothing for a period without markers", () => {
		expect(idsFor("day", "2026-12-01")).toEqual([]);
	});

	it("covers its own day and not the next one", () => {
		expect(idsFor("day", "2026-12-03")).toEqual(["thursday"]);
		expect(idsFor("day", "2026-12-04")).toEqual([]);
	});

	it("marks each item as a whole-day marker with the layer, kind and label", () => {
		const [item] = layer.getItems(rangeFor("day", "2026-12-03"));

		expect(item).toMatchObject({
			layer: "notificationDays",
			start: "2026-12-03T00:00",
			end: "2026-12-04T00:00",
			label: "MVA-frist",
			kind: "urgent",
			allDay: true,
		});
	});

	it("ends a marker on the clock-change day at the next midnight", () => {
		const [item] = layer.getItems(rangeFor("day", "2026-10-25"));

		expect(item).toMatchObject({
			start: "2026-10-25T00:00",
			end: "2026-10-26T00:00",
		});
	});

	it("ends a marker on new year's eve on the first day of the next year", () => {
		const [item] = layer.getItems(rangeFor("day", "2026-12-31"));

		expect(item.end).toBe("2027-01-01T00:00");
		expect(idsFor("year", "2027-06-01")).toEqual([]);
	});

	it("ignores a date that has a time of day", () => {
		const brokenLayer = createNotificationDaysLayer(() => [
			{
				id: "withTime",
				date: "2026-11-30T10:00",
				label: "Feil format",
				kind: "normal",
			},
		]);

		expect(brokenLayer.getItems(rangeFor("day", "2026-11-30"))).toEqual([]);
	});
});
