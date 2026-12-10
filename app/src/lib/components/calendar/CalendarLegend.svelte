<script lang="ts">
	import { type AppointmentTypeId, appointmentTypes } from "#lib/calendar/appointmentTypes.ts";
	import { appointmentTypeColors } from "#lib/calendar/colors.ts";
	import type { CalendarItem } from "#lib/calendar/logic/items.ts";

	type Props = {
		/** The appointments in the period shown, counted per type */
		appointments: CalendarItem[];
	};

	const { appointments }: Props = $props();

	const typeIds = Object.keys(appointmentTypes) as AppointmentTypeId[];

	function count(type: AppointmentTypeId): number {
		return appointments.filter((appointment) => appointment.kind === type).length;
	}
</script>

<ul
	class="legend ds-list--unstyled"
	aria-label="Fargeforklaring"
>
	{#each typeIds as type (type)}
		<li>
			<span
				class="pg-dot"
				style:--dot-color={appointmentTypeColors[type].background}
				aria-hidden="true"
			></span>
			<span class="pg-truncate">{appointmentTypes[type].label}</span>
			<span class="count pg-subtle">{count(type)}</span>
		</li>
	{/each}
</ul>

<style>
	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 1rem;
		color: var(--ds-color-text-default);
		font-size: 0.875rem;
	}

	li {
		display: flex;
		align-items: center;
		gap: 0.375rem;
	}

	.count {
		font-variant-numeric: tabular-nums;
	}

	/* One line: the labels shorten before it wraps */
	@media (width < 57.5rem) {
		.legend {
			flex-wrap: nowrap;
			gap: 0.75rem;
		}

		li {
			min-width: 0;
		}

		.count {
			flex: none;
		}
	}
</style>
