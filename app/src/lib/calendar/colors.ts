import type { AppointmentTypeId } from "./appointmentTypes";

// The calendar's own colours, kept apart from the Designsystemet theme on purpose:
// they are data, so they can become user settings later. These are the defaults.
// Each colour has at least 3:1 contrast against white, so a small dot is still easy to see.

// Dots in the month grid: one per layer
export const layerColors: Record<string, string> = {
	appointments: "#9e1b62",
	workHours: "#5f6368",
	notificationDays: "#b26a00",
};

// The appointments themselves, in the day and week views
export const appointmentTypeColors: Record<AppointmentTypeId, string> = {
	consultation: "#2f6fbf",
	tattoo: "#9e1b62",
	unavailable: "#5f6368",
};
