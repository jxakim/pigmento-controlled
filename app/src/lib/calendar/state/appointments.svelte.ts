import type { Appointment } from "../appointment";

const appointments = $state<Appointment[]>([
	{
		id: "1",
		type: "consultation",
		start: "2026-11-30T09:00",
		end: "2026-11-30T09:30",
		client: "Viktor Nymoen",
	},
	{
		id: "2",
		type: "tattoo",
		start: "2026-11-30T10:00",
		end: "2026-11-30T14:00",
		client: "Joakim Solvang Christiansen",
		description: "Tiger på magen",
	},
	{
		id: "3",
		type: "unavailable",
		start: "2026-12-01T12:00",
		end: "2026-12-01T13:00",
	},
	{
		id: "4",
		type: "consultation",
		start: "2026-12-02T11:00",
		end: "2026-12-02T11:30",
		client: "Per Berg",
	},
	{
		id: "5",
		type: "tattoo",
		start: "2026-12-02T11:00",
		end: "2026-12-02T15:00",
		client: "Lise Dahl",
	},
	{
		id: "6",
		type: "tattoo",
		start: "2026-12-04T18:00",
		end: "2026-12-04T23:00",
		client: "Jonas Lie",
	},
]);

export function getAppointments(): Appointment[] {
	return appointments;
}
