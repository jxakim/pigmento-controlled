import { type CalendarItem, itemsInRange } from "../logic/items";
import type { WorkShift } from "../workShift";
import type { CalendarLayer } from "./layer";

const labels = {
	planned: "Planlagt",
	worked: "Jobbet",
} satisfies Record<WorkShift["kind"], string>;

function toCalendarItem(shift: WorkShift): CalendarItem {
	return {
		id: shift.id,
		layer: "workHours",
		start: shift.start,
		end: shift.end,
		label: labels[shift.kind],
		kind: shift.kind,
	};
}

export function createWorkHoursLayer(getWorkHours: () => WorkShift[]): CalendarLayer {
	return {
		id: "workHours",
		label: "Arbeidstid",
		getItems(range) {
			return itemsInRange(getWorkHours().map(toCalendarItem), range);
		},
	};
}
