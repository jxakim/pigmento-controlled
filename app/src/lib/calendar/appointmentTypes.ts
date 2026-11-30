type DsColor = "accent" | "neutral" | "info" | "success" | "warning" | "danger";

type AppointmentTypeConfig = {
	label: string;
	color: DsColor;
};

export const appointmentTypes = {
	consultation: { label: "Konsultasjon", color: "info" },
	tattoo: { label: "Tatovering", color: "accent" },
	unavailable: { label: "Ikke tilgjengelig", color: "neutral" },
} as const satisfies Record<string, AppointmentTypeConfig>;

export type AppointmentTypeId = keyof typeof appointmentTypes;
