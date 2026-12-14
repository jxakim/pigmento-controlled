import { describe, expect, it } from "vitest";
import { appointmentTypeColors, getItemColor, layerColors } from "#lib/calendar/colors.ts";
import type { CalendarItem, LayerId } from "#lib/calendar/logic/items.ts";

function item(layer: LayerId, kind: string): CalendarItem {
	return { id: "1", layer, kind, start: "2026-11-05T10:00", end: "2026-11-05T11:00", label: "Test" };
}

function relativeLuminance(hex: string): number {
	const [red, green, blue] = [1, 3, 5].map((start) => {
		const channel = Number.parseInt(hex.slice(start, start + 2), 16) / 255;
		return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
	});
	return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrastRatio(first: string, second: string): number {
	const [lighter, darker] = [relativeLuminance(first), relativeLuminance(second)].sort((a, b) => b - a);
	return (lighter + 0.05) / (darker + 0.05);
}

const allColors = Object.entries({ ...layerColors, ...appointmentTypeColors });

describe("colour contrast", () => {
	it.each(allColors)("%s: text on background is at least 4.5:1", (_, color) => {
		expect(contrastRatio(color.text, color.background)).toBeGreaterThanOrEqual(4.5);
	});

	it.each(allColors)("%s: marker on white is at least 3:1", (_, color) => {
		expect(contrastRatio(color.marker, "#ffffff")).toBeGreaterThanOrEqual(3);
	});
});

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
