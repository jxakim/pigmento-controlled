import { describe, expect, it } from "vitest";
import { createWorkHoursLayer } from "../lib/calendar/layers/workHours";
import { parseIsoDate } from "../lib/calendar/logic/dates";
import { getRange, type Level } from "../lib/calendar/logic/period";
import type { WorkShift } from "../lib/calendar/workShift";

const testShifts: WorkShift[] = [
	{
		id: "lastWeek",
		start: "2026-11-25T08:00",
		end: "2026-11-25T16:00",
		kind: "worked",
	},
	{
		id: "saturdayLate",
		start: "2026-11-28T20:00",
		end: "2026-11-29T00:00",
		kind: "worked",
	},
	{
		id: "sunday",
		start: "2026-11-29T08:00",
		end: "2026-11-29T15:00",
		kind: "worked",
	},
	{
		id: "tuesdayPlanned",
		start: "2026-12-01T08:00",
		end: "2026-12-01T16:00",
		kind: "planned",
	},
	{
		id: "tuesdayWorked",
		start: "2026-12-01T08:30",
		end: "2026-12-01T16:30",
		kind: "worked",
	},
	{
		id: "nextWeek",
		start: "2026-12-09T10:00",
		end: "2026-12-09T18:00",
		kind: "planned",
	},
];

const layer = createWorkHoursLayer(() => testShifts);

// Returns only the ids, so expectations are short and readable
function idsFor(level: Level, isoDate: string): string[] {
	const range = getRange({ level, date: parseIsoDate(isoDate) });
	return layer.getItems(range).map((item) => item.id);
}

describe("work hours layer", () => {
	it("returns planned and worked shifts together in a week", () => {
		expect(idsFor("week", "2026-11-30")).toEqual([
			"tuesdayPlanned",
			"tuesdayWorked",
		]);
	});

	it("returns the shifts in a month", () => {
		expect(idsFor("month", "2026-11-15")).toEqual([
			"lastWeek",
			"saturdayLate",
			"sunday",
		]);
	});

	it("keeps a shift ending at 24:00 on its own day only", () => {
		expect(idsFor("day", "2026-11-28")).toEqual(["saturdayLate"]);
		expect(idsFor("day", "2026-11-29")).toEqual(["sunday"]);
	});

	it("returns nothing for a period without shifts", () => {
		expect(idsFor("day", "2026-11-30")).toEqual([]);
	});

	it("marks each item with the layer, the kind and a label", () => {
		const items = layer.getItems(
			getRange({ level: "day", date: parseIsoDate("2026-12-01") }),
		);

		expect(items).toMatchObject([
			{
				id: "tuesdayPlanned",
				layer: "workHours",
				kind: "planned",
				label: "Planlagt",
			},
			{
				id: "tuesdayWorked",
				layer: "workHours",
				kind: "worked",
				label: "Jobbet",
			},
		]);
	});
});
