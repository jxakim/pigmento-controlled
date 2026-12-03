import { formatIsoDate, parseIsoDate } from "../logic/dates";
import { type CalendarItem, isValidItem, itemsInRange } from "../logic/items";
import type { NotificationDay } from "../notificationDay";
import type { CalendarLayer } from "./layer";

function nextDay(isoDate: string): string {
	const date = parseIsoDate(isoDate);
	return formatIsoDate(new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1));
}

function toCalendarItem(day: NotificationDay): CalendarItem {
	return {
		id: day.id,
		layer: "notificationDays",
		start: `${day.date}T00:00`,
		end: `${nextDay(day.date)}T00:00`,
		label: day.label,
		kind: day.kind,
		allDay: true,
	};
}

export function createNotificationDaysLayer(getNotificationDays: () => NotificationDay[]): CalendarLayer {
	return {
		id: "notificationDays",
		label: "Varseldager",
		getItems(range) {
			return itemsInRange(getNotificationDays().map(toCalendarItem).filter(isValidItem), range);
		},
	};
}
