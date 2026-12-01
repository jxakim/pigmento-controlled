import type { Notes } from "../notes";

const notes = $state<Notes>({
	"2026-W49": "Bestill blekk før fredag",
	"2026-12": "Julestengt 23.–27. desember",
});

export function getNotes(): Notes {
	return notes;
}
