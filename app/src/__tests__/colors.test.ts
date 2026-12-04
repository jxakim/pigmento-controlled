import { describe, expect, it } from "vitest";
import { appointmentTypeColors, getItemColor, layerColors } from "#lib/calendar/colors.ts";
import type { CalendarItem } from "#lib/calendar/logic/items.ts";

function item(layer: string, kind: string): CalendarItem {
	return { id: "1", layer, kind, start: "2026-11-05T10:00", end: "2026-11-05T11:00", label: "Test" };
}

describe("getItemColor", () => {
	it("gives an appointment the colour of its type", () => {
		expect(getItemColor(item("appointments", "tattoo"))).toBe(appointmentTypeColors.tattoo);
	});

	it("gives other layers the layer colour", () => {
		expect(getItemColor(item("workHours", "planned"))).toBe(layerColors.workHours);
	});

	it("falls back to the layer colour for an unknown appointment type", () => {
		expect(getItemColor(item("appointments", "unknown"))).toBe(layerColors.appointments);
	});
});
