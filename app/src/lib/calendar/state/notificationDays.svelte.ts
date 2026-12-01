import type { NotificationDay } from "../notificationDay";

const notifications = $state<NotificationDay[]>([
	{
		id: "1",
		date: "2026-11-30",
		label: "Joakim venter spent på konsultasjon",
		kind: "normal",
	},
	{
		id: "2",
		date: "2026-12-01",
		label: "Viktor Nymoen skal ha tatovering",
		kind: "urgent",
	},
	{
		id: "3",
		date: "2026-12-02",
		label: "Joakim venter spent på tatovering",
		kind: "normal",
	},
	{
		id: "4",
		date: "2026-11-27",
		label: "Joakim må betale depositum",
		kind: "urgent",
	},
]);

export function getNotificationDays(): NotificationDay[] {
	return notifications;
}
