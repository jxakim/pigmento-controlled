import { describe, expect, it } from "vitest";
import { formatIsoDate, parseIsoDate } from "../lib/calendar/logic/dates";
import { changeLevel, goBack, type Navigation } from "../lib/calendar/logic/levelStack";
import { type Level, move, type Period } from "../lib/calendar/logic/period";

function period(level: Level, date: string): Period {
	return { level, date: parseIsoDate(date) };
}

// Turns a navigation into "level date | stack", so expectations are short and readable
function describeNavigation(navigation: Navigation | undefined): string | undefined {
	if (!navigation) return undefined;

	const { period, stack } = navigation;
	return `${period.level} ${formatIsoDate(period.date)} | ${stack.join(" ")}`;
}

describe("changeLevel", () => {
	it("remembers the level we came from when the level changes", () => {
		const result = changeLevel(period("month", "2026-12-01"), period("day", "2026-12-03"), []);

		expect(describeNavigation(result)).toBe("day 2026-12-03 | month");
	});

	it("adds to the levels that are already remembered", () => {
		const result = changeLevel(period("month", "2026-12-01"), period("day", "2026-12-03"), ["year"]);

		expect(describeNavigation(result)).toBe("day 2026-12-03 | year month");
	});

	it("leaves the stack alone when the level stays the same", () => {
		const result = changeLevel(period("week", "2026-11-30"), period("week", "2026-12-07"), ["month"]);

		expect(describeNavigation(result)).toBe("week 2026-12-07 | month");
	});

	it("does not change the stack it was given", () => {
		const stack: Level[] = ["year"];
		changeLevel(period("month", "2026-12-01"), period("day", "2026-12-03"), stack);

		expect(stack).toEqual(["year"]);
	});
});

describe("goBack", () => {
	it("returns to the last remembered level and keeps the current date", () => {
		const result = goBack(period("day", "2026-12-03"), ["year", "month"]);

		expect(describeNavigation(result)).toBe("month 2026-12-03 | year");
	});

	it("goes to the parent level when nothing is remembered", () => {
		const result = goBack(period("day", "2026-12-03"), []);

		expect(describeNavigation(result)).toBe("week 2026-12-03 | ");
	});

	it("has nowhere to go from a year with nothing remembered", () => {
		expect(goBack(period("year", "2026-12-03"), [])).toBeUndefined();
	});

	it("does not change the stack it was given", () => {
		const stack: Level[] = ["year", "month"];
		goBack(period("day", "2026-12-03"), stack);

		expect(stack).toEqual(["year", "month"]);
	});
});

describe("going in and back out", () => {
	it("goes year → month → day and back out to the year, without bouncing", () => {
		let navigation: Navigation = { period: period("year", "2026-01-01"), stack: [] };

		navigation = changeLevel(navigation.period, period("month", "2026-12-01"), navigation.stack);
		navigation = changeLevel(navigation.period, period("day", "2026-12-03"), navigation.stack);
		expect(describeNavigation(navigation)).toBe("day 2026-12-03 | year month");

		const toMonth = goBack(navigation.period, navigation.stack);
		expect(describeNavigation(toMonth)).toBe("month 2026-12-03 | year");

		const toYear = toMonth && goBack(toMonth.period, toMonth.stack);
		expect(describeNavigation(toYear)).toBe("year 2026-12-03 | ");

		const nowhere = toYear && goBack(toYear.period, toYear.stack);
		expect(nowhere).toBeUndefined();
	});

	it("goes back to the month we are in now, not the one we came from", () => {
		const opened = changeLevel(period("month", "2026-11-01"), period("day", "2026-11-30"), []);

		// Swipe forward three days, into December. The level does not change, so the stack stays.
		const swiped = changeLevel(opened.period, move(opened.period, 3), opened.stack);
		const back = goBack(swiped.period, swiped.stack);

		expect(describeNavigation(back)).toBe("month 2026-12-03 | ");
	});
});
