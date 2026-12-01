import { getKey, type Period } from "./logic/period";

export type Notes = Record<string, string>;

export function getNote(notes: Notes, period: Period): string {
	return notes[getKey(period)] ?? "";
}
