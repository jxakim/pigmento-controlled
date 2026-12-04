import type { AppointmentTypeId } from "./appointmentTypes";
import type { CalendarItem } from "./logic/items";

// The calendar's own colours, kept apart from the Designsystemet theme on purpose:
// they are data, so they can become user settings later. These are the defaults.
// text is shown on top of background, so the pair needs at least 4.5:1 contrast.

export type ItemColor = {
	background: string;
	text: string;
};

export const layerColors: Record<string, ItemColor> = {
	appointments: {
		background: "#9e1b62",
		text: "#ffffff",
	},
	workHours: {
		background: "#5f6368",
		text: "#ffffff",
	},
	notificationDays: {
		background: "#dd9f41",
		text: "#3d2600",
	},
};

export const appointmentTypeColors: Record<AppointmentTypeId, ItemColor> = {
	consultation: {
		background: "#d1e7ff",
		text: "#002142",
	},
	tattoo: {
		background: "#002142",
		text: "#ffffff",
	},
	unavailable: {
		background: "#c2c2c2",
		text: "#333333",
	},
};

// Appointments get the colour of their type; kind is a plain string, so an unknown type falls back to the layer colour
export function getItemColor(item: CalendarItem): ItemColor {
	const typeColor = item.layer === "appointments" ? appointmentTypeColors[item.kind as AppointmentTypeId] : undefined;

	return typeColor ?? layerColors[item.layer];
}
