import { describe, expect, it } from "vitest";
import { shareLines } from "../lib/calendar/logic/weekList";

describe("shareLines", () => {
	it.each([
		["everything fits", [0, 2, 1], 10, [0, 2, 1]],
		["one busy day takes all the room", [5, 0, 0], 3, [3, 0, 0]],
		["busy days share, the leftover goes to the earliest", [4, 4, 0], 5, [3, 2, 0]],
		["a quiet day keeps all of its few", [1, 6, 6], 5, [1, 2, 2]],
		["no room", [2, 1], 0, [0, 0]],
		["less than no room, on a very low screen", [2, 1], -3, [0, 0]],
	])("%s", (_, counts, budget, lines) => {
		expect(shareLines(counts, budget)).toEqual(lines);
	});
});
