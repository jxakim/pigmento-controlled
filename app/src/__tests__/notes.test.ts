import { describe, expect, it } from "vitest";
import { parseIsoDate } from "../lib/calendar/logic/dates";
import type { Level } from "../lib/calendar/logic/period";
import { getNote, type Notes } from "../lib/calendar/notes";

const testNotes: Notes = {
	"2026-W49": "Bestill blekk før fredag",
	"2026-W53": "Årsoppgjør",
	"2026-12": "Julestengt 23.–27. desember",
	"2026-12-03": "MVA-frist",
};

function noteFor(level: Level, isoDate: string): string {
	return getNote(testNotes, { level, date: parseIsoDate(isoDate) });
}

describe("getNote", () => {
	it("finds a week note from any day in that week", () => {
		expect(noteFor("week", "2026-11-30")).toBe("Bestill blekk før fredag");
		expect(noteFor("week", "2026-12-06")).toBe("Bestill blekk før fredag");
	});

	it("finds a month note and a day note", () => {
		expect(noteFor("month", "2026-12-15")).toBe("Julestengt 23.–27. desember");
		expect(noteFor("day", "2026-12-03")).toBe("MVA-frist");
	});

	it("keeps the notes for each level apart", () => {
		// 2026-12-03 is in week 49 and in December, but those notes belong to other levels
		expect(noteFor("week", "2026-12-03")).toBe("Bestill blekk før fredag");
		expect(noteFor("day", "2026-12-04")).toBe("");
		expect(noteFor("year", "2026-12-03")).toBe("");
	});

	it("finds the week 53 note from both sides of the new year", () => {
		expect(noteFor("week", "2026-12-28")).toBe("Årsoppgjør");
		expect(noteFor("week", "2027-01-03")).toBe("Årsoppgjør");
	});

	it("returns an empty string for a period without a note", () => {
		expect(noteFor("week", "2026-11-23")).toBe("");
		expect(getNote({}, { level: "month", date: parseIsoDate("2026-12-01") })).toBe("");
	});
});
