import { describe, expect, it } from "vitest";
import type { Appointment } from "../lib/calendar/appointment";
import { createAppointmentsLayer } from "../lib/calendar/layers/appointments";
import { parseIsoDate } from "../lib/calendar/logic/dates";
import { getRange, type Level } from "../lib/calendar/logic/period";

const testAppointments: Appointment[] = [
	{
		id: "lastWeek",
		type: "tattoo",
		start: "2026-11-25T10:00",
		end: "2026-11-25T12:00",
		client: "Kari Nordmann",
	},
	{
		id: "endsAtMidnight",
		type: "tattoo",
		start: "2026-11-29T20:00",
		end: "2026-11-30T00:00",
		client: "Ola Hansen",
	},
	{
		id: "monday",
		type: "consultation",
		start: "2026-11-30T09:00",
		end: "2026-11-30T09:30",
		client: "Per Berg",
	},
	{
		id: "wednesday",
		type: "unavailable",
		start: "2026-12-02T12:00",
		end: "2026-12-02T13:00",
	},
	{
		id: "nextWeek",
		type: "tattoo",
		start: "2026-12-09T10:00",
		end: "2026-12-09T14:00",
		client: "Lise Dahl",
	},
];

const layer = createAppointmentsLayer(() => testAppointments);

// Returns only the ids, so expectations are short and readable
function idsFor(level: Level, isoDate: string): string[] {
	const range = getRange({ level, date: parseIsoDate(isoDate) });
	return layer.getItems(range).map((item) => item.id);
}

describe("appointments layer", () => {
	it("returns the appointments in a week that crosses into a new month", () => {
		// endsAtMidnight ends exactly when the week starts, so it is not included
		expect(idsFor("week", "2026-11-30")).toEqual(["monday", "wednesday"]);
	});

	it("returns the appointments in a month", () => {
		expect(idsFor("month", "2026-11-15")).toEqual([
			"lastWeek",
			"endsAtMidnight",
			"monday",
		]);
	});

	it("returns nothing for a period without appointments", () => {
		expect(idsFor("day", "2026-12-01")).toEqual([]);
	});

	it("marks each item with the layer and the appointment type", () => {
		const [item] = layer.getItems(
			getRange({ level: "day", date: parseIsoDate("2026-11-30") }),
		);
		expect(item).toMatchObject({
			layer: "appointments",
			kind: "consultation",
			label: "Per Berg",
		});
	});

	it.each([undefined, "", "   "])(
		"uses the type label when the client is %j",
		(client) => {
			const layer = createAppointmentsLayer(() => [
				{
					id: "x",
					type: "unavailable",
					start: "2026-11-30T12:00",
					end: "2026-11-30T13:00",
					client,
				},
			]);
			const [item] = layer.getItems(
				getRange({ level: "day", date: parseIsoDate("2026-11-30") }),
			);
			expect(item.label).toBe("Ikke tilgjengelig");
		},
	);
});
