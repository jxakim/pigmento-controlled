type AppointmentTypeConfig = {
	label: string;
};

// The colour of each type lives in colors.ts
export const appointmentTypes = {
	consultation: { label: "Konsultasjon" },
	tattoo: { label: "Tatovering" },
	unavailable: { label: "Ikke tilgjengelig" },
} as const satisfies Record<string, AppointmentTypeConfig>;

export type AppointmentTypeId = keyof typeof appointmentTypes;

export const blockedTimeType: AppointmentTypeId = "unavailable";
