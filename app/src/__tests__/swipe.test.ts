import { describe, expect, it } from "vitest";
import { getSwipeDirection } from "../lib/calendar/swipe";

describe("getSwipeDirection", () => {
	it.each([
		["a swipe to the left", -80, 0, "next"],
		["a swipe to the right", 80, 0, "previous"],
		["exactly the minimum distance", -60, 0, "next"],
		["a slightly slanted swipe", 80, 30, "previous"],
		["a movement that is too short", -59, 0, undefined],
		["a mostly vertical movement (scrolling)", 70, 90, undefined],
		["an exactly diagonal movement", 70, -70, undefined],
		["no movement (a tap)", 0, 0, undefined],
	] as const)("%s → %s", (_, dx, dy, direction) => {
		expect(getSwipeDirection(dx, dy)).toBe(direction);
	});
});
