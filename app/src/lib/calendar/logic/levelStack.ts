import { getParent, type Level, type Period } from "./period";

// The period to show, and the levels Back should return to (the last one first)
export type Navigation = { period: Period; stack: Level[] };

// Go to another period. If the level changes, remember the level we came from.
export function changeLevel(current: Period, next: Period, stack: Level[]): Navigation {
	if (next.level === current.level) {
		return { period: next, stack };
	}

	return { period: next, stack: [...stack, current.level] };
}

// Go back to the level we came from, or to the parent level if there is none.
// Returns undefined when there is nowhere to go back to (year, with an empty stack).
export function goBack(current: Period, stack: Level[]): Navigation | undefined {
	const level = stack.at(-1);

	if (level) {
		return { period: { level, date: current.date }, stack: stack.slice(0, -1) };
	}

	const parent = getParent(current);
	return parent && { period: parent, stack: [] };
}
