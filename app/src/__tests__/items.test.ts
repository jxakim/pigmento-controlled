import { describe, expect, it } from "vitest";
import {
	type CalendarItem,
	describeDayStatus,
	describeItems,
	formatDuration,
	formatTimeRange,
	formatTimeStart,
	formatWorkHours,
	getAppointmentsOnDay,
	getItemsInLayer,
	getItemsOnDay,
	getItemsOutsideLayer,
	groupByDay,
	itemsInRange,
	splitByDay,
} from "../lib/calendar/logic/items";

function item(start: string, end: string, id = "a"): CalendarItem {
	return { id, layer: "appointments", start, end, label: id, kind: "test" };
}

// Turns segments into "start end", so expectations are short and readable
function times(items: CalendarItem[]): string[] {
	return items.map((i) => `${i.start} ${i.end}`);
}

describe("splitByDay", () => {
	it.each([
		["bad", "zzz"],
		["2026-00-15T10:00", "2026-01-01T00:00"],
	])("returns nothing for an invalid time (%s), instead of looping forever", (start, end) => {
		expect(splitByDay(item(start, end))).toEqual([]);
	});

	it("keeps an item within one day as it is", () => {
		expect(times(splitByDay(item("2026-11-05T10:00", "2026-11-05T12:00")))).toEqual([
			"2026-11-05T10:00 2026-11-05T12:00",
		]);
	});

	it("keeps an item ending at 24:00 as one segment", () => {
		expect(times(splitByDay(item("2026-11-05T18:00", "2026-11-06T00:00")))).toEqual([
			"2026-11-05T18:00 2026-11-06T00:00",
		]);
	});

	it("splits an item crossing midnight in two", () => {
		expect(times(splitByDay(item("2026-11-05T22:00", "2026-11-06T02:00")))).toEqual([
			"2026-11-05T22:00 2026-11-06T00:00",
			"2026-11-06T00:00 2026-11-06T02:00",
		]);
	});

	it("splits correctly across the clock change", () => {
		expect(times(splitByDay(item("2026-10-24T20:00", "2026-10-26T03:00")))).toEqual([
			"2026-10-24T20:00 2026-10-25T00:00",
			"2026-10-25T00:00 2026-10-26T00:00",
			"2026-10-26T00:00 2026-10-26T03:00",
		]);
	});

	it("keeps the other fields on every segment", () => {
		const segments = splitByDay(item("2026-11-05T22:00", "2026-11-06T02:00", "x"));
		expect(segments.every((s) => s.id === "x" && s.label === "x")).toBe(true);
	});
});

describe("itemsInRange", () => {
	const november6 = {
		start: new Date(2026, 10, 6),
		end: new Date(2026, 10, 7),
	};

	it.each([
		["inside the range", "2026-11-06T10:00", "2026-11-06T12:00", true],
		["the day before", "2026-11-05T10:00", "2026-11-05T12:00", false],
		["ending exactly when the range starts", "2026-11-05T18:00", "2026-11-06T00:00", false],
		["partly inside", "2026-11-05T22:00", "2026-11-06T02:00", true],
		["covering the whole range", "2026-11-01T00:00", "2026-11-30T00:00", true],
	])("an item %s → included: %s", (_, start, end, included) => {
		expect(itemsInRange([item(start, end)], november6)).toHaveLength(included ? 1 : 0);
	});

	it("returns nothing for an empty range", () => {
		const empty = { start: new Date(2026, 10, 6), end: new Date(2026, 10, 6) };
		expect(itemsInRange([item("2026-11-05T22:00", "2026-11-06T02:00")], empty)).toEqual([]);
	});
});

describe("getItemsInLayer and getItemsOutsideLayer", () => {
	const appointment = item("2026-11-05T10:00", "2026-11-05T11:00", "a");
	const shift: CalendarItem = { ...item("2026-11-05T08:00", "2026-11-05T16:00", "b"), layer: "workHours" };

	it("keeps only the items in the given layer", () => {
		expect(getItemsInLayer([appointment, shift], "workHours")).toEqual([shift]);
	});

	it("keeps only the items outside the given layer", () => {
		expect(getItemsOutsideLayer([appointment, shift], "workHours")).toEqual([appointment]);
	});
});

describe("getItemsOnDay", () => {
	const itemsByDay = groupByDay([item("2026-11-05T10:00", "2026-11-05T11:00", "a")]);

	it("returns the items starting on that day", () => {
		expect(getItemsOnDay(itemsByDay, new Date(2026, 10, 5)).map((found) => found.id)).toEqual(["a"]);
	});

	it("returns an empty list for a day without items", () => {
		expect(getItemsOnDay(itemsByDay, new Date(2026, 10, 6))).toEqual([]);
	});
});

describe("getAppointmentsOnDay", () => {
	const appointment = item("2026-11-05T10:00", "2026-11-05T11:00", "a");
	const shift: CalendarItem = { ...item("2026-11-05T08:00", "2026-11-05T16:00", "b"), layer: "workHours" };
	const itemsByDay = groupByDay([appointment, shift]);

	it("returns the appointments on that day, without the work hours", () => {
		expect(getAppointmentsOnDay(itemsByDay, new Date(2026, 10, 5)).map((found) => found.id)).toEqual(["a"]);
	});
});

describe("describeDayStatus", () => {
	const booked = (kind: string) => ({ ...item("2026-11-05T10:00", "2026-11-05T11:00"), kind });

	it.each([
		["nothing", [], "Ledig"],
		["only blocked time", [booked("unavailable")], "Blokkert"],
		["one appointment", [booked("tattoo")], "1 avtale"],
		[
			"two appointments and blocked time",
			[booked("tattoo"), booked("consultation"), booked("unavailable")],
			"2 avtaler",
		],
	])("%s → %s", (_, appointments, status) => {
		expect(describeDayStatus(appointments)).toBe(status);
	});
});

describe("describeItems", () => {
	const at = (id: string) => item("2026-11-05T10:00", "2026-11-05T11:00", id);

	it.each([
		[[], undefined],
		[[at("Per Berg")], "1 oppføring: Per Berg"],
		[[at("Per Berg"), at("Kari Nord")], "2 oppføringer: Per Berg, Kari Nord"],
	])("%#: %s", (items, description) => {
		expect(describeItems(items)).toBe(description);
	});
});

describe("formatTimeRange", () => {
	it("shows start and end on the same day", () => {
		expect(formatTimeRange(item("2026-11-05T10:00", "2026-11-05T14:30"))).toBe("10:00–14:30");
	});

	it("shows an end at midnight as 24:00", () => {
		expect(formatTimeRange(item("2026-11-05T22:00", "2026-11-06T00:00"))).toBe("22:00–24:00");
	});

	it("shows an all-day item as the whole day", () => {
		const allDay = { ...item("2026-11-05T00:00", "2026-11-06T00:00"), allDay: true };
		expect(formatTimeRange(allDay)).toBe("Hele dagen");
	});
});

describe("formatTimeStart", () => {
	it("shows the start of an item within one day", () => {
		expect(formatTimeStart(item("2026-11-05T10:00", "2026-11-05T14:30"))).toBe("10:00");
	});

	it("shows a real start at midnight as 00:00", () => {
		expect(formatTimeStart(item("2026-11-06T00:00", "2026-11-06T02:00"))).toBe("00:00");
	});

	it("shows the end, not 00:00, for the part continuing from the day before", () => {
		const segments = splitByDay(item("2026-11-05T22:00", "2026-11-06T02:00"));
		expect(segments.map(formatTimeStart)).toEqual(["22:00", "til 02:00"]);
	});

	it("shows a full middle day of a multi-day item as the whole day", () => {
		const segments = splitByDay(item("2026-11-05T12:00", "2026-11-07T12:00"));
		expect(segments.map(formatTimeStart)).toEqual(["12:00", "Hele dagen", "til 12:00"]);
	});

	it("shows an all-day item as the whole day", () => {
		const allDay = { ...item("2026-11-05T00:00", "2026-11-06T00:00"), allDay: true };
		expect(formatTimeStart(allDay)).toBe("Hele dagen");
	});
});

// Turns the map into { "2026-11-05": ["a", "b"] }, so expectations are short and readable
function ids(byDay: Map<string, CalendarItem[]>): Record<string, string[]> {
	return Object.fromEntries([...byDay].map(([day, items]) => [day, items.map((i) => i.id)]));
}

describe("groupByDay", () => {
	it("returns an empty map when there are no items", () => {
		expect(groupByDay([]).size).toBe(0);
	});

	it("groups items by the date they start on, in the order they came", () => {
		const items = [
			item("2026-11-05T10:00", "2026-11-05T11:00", "a"),
			item("2026-11-06T09:00", "2026-11-06T10:00", "b"),
			item("2026-11-05T14:00", "2026-11-05T15:00", "c"),
		];

		expect(ids(groupByDay(items))).toEqual({
			"2026-11-05": ["a", "c"],
			"2026-11-06": ["b"],
		});
	});

	it("puts an item crossing midnight on both days, as that day's part", () => {
		const byDay = groupByDay([item("2026-11-05T22:00", "2026-11-06T02:00")]);

		expect(times(byDay.get("2026-11-05") ?? [])).toEqual(["2026-11-05T22:00 2026-11-06T00:00"]);
		expect(times(byDay.get("2026-11-06") ?? [])).toEqual(["2026-11-06T00:00 2026-11-06T02:00"]);
	});

	it("puts a three-day item on all three days", () => {
		const byDay = groupByDay([item("2026-11-05T12:00", "2026-11-07T12:00")]);

		expect([...byDay.keys()]).toEqual(["2026-11-05", "2026-11-06", "2026-11-07"]);
	});

	it("does not put an item ending at 24:00 on the next day", () => {
		const byDay = groupByDay([item("2026-11-05T18:00", "2026-11-06T00:00")]);

		expect([...byDay.keys()]).toEqual(["2026-11-05"]);
	});

	it("skips invalid items", () => {
		expect(groupByDay([item("bad", "zzz")]).size).toBe(0);
	});
});

describe("formatDuration", () => {
	it.each([
		["whole hours", "2026-11-05T08:00", "2026-11-05T19:00", "11 t"],
		["a half hour", "2026-11-05T10:00", "2026-11-05T18:30", "8,5 t"],
		["until midnight", "2026-11-05T12:00", "2026-11-06T00:00", "12 t"],
	])("%s", (_, start, end, duration) => {
		expect(formatDuration(item(start, end))).toBe(duration);
	});
});

describe("formatWorkHours", () => {
	function shift(start: string, end: string, label: string): CalendarItem {
		return { ...item(start, end), layer: "workHours", label };
	}

	it("says so when there are no work hours", () => {
		expect(formatWorkHours([item("2026-11-05T10:00", "2026-11-05T11:00")])).toBe("Ingen arbeidstid planlagt");
	});

	it("lists every shift with its label, and leaves out appointments", () => {
		const segments = [
			shift("2026-11-05T10:00", "2026-11-05T18:00", "Planlagt"),
			item("2026-11-05T11:00", "2026-11-05T12:00"),
			shift("2026-11-05T10:30", "2026-11-05T19:00", "Jobbet"),
		];

		expect(formatWorkHours(segments)).toBe("Planlagt 10:00–18:00 · Jobbet 10:30–19:00");
	});

	it("shows a shift until midnight as 24:00", () => {
		expect(formatWorkHours([shift("2026-11-05T12:00", "2026-11-06T00:00", "Jobbet")])).toBe("Jobbet 12:00–24:00");
	});
});
