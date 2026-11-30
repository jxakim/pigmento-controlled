import type { AppointmentTypeId } from "./appointmentTypes";

export type Appointment = {
	id: string;
	type: AppointmentTypeId;
	start: string;
	end: string;
	client?: string;
	description?: string;
};
