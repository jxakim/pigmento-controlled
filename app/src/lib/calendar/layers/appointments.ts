import type { Appointment } from "../appointment";
import { appointmentTypes } from "../appointmentTypes";
import { type CalendarItem, itemsInRange } from "../logic/items";
import type { CalendarLayer } from "./layer";

function toCalendarItem(appointment: Appointment): CalendarItem {
	return {
		id: appointment.id,
		layer: "appointments",
		start: appointment.start,
		end: appointment.end,
		label: appointment.client?.trim() || appointmentTypes[appointment.type].label,
		kind: appointment.type,
	};
}

export function createAppointmentsLayer(getAppointments: () => Appointment[]): CalendarLayer {
	return {
		id: "appointments",
		label: "Avtaler",
		getItems(range) {
			return itemsInRange(getAppointments().map(toCalendarItem), range);
		},
	};
}
