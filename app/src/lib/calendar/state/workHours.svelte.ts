import type { WorkShift } from "../workShift";

const workHours = $state<WorkShift[]>([
	{
		id: "shift-1",
		start: "2026-11-30T10:00",
		end: "2026-11-30T18:00",
		kind: "planned",
	},
	{
		id: "shift-2",
		start: "2026-11-30T10:30",
		end: "2026-11-30T19:00",
		kind: "worked",
	},
	{
		id: "shift-3",
		start: "2026-12-04T12:00",
		end: "2026-12-04T23:00",
		kind: "planned",
	},
	{
		id: "shift-4",
		start: "2026-12-07T06:00",
		end: "2026-12-08T00:00",
		kind: "planned",
	},
	{
		id: "shift-5",
		start: "2026-12-06T06:00",
		end: "2026-12-07T00:00",
		kind: "planned",
	},
	{
		id: "shift-6",
		start: "2026-12-06T08:00",
		end: "2026-12-06T19:00",
		kind: "worked",
	},
]);

export function getWorkHours(): WorkShift[] {
	return workHours;
}
