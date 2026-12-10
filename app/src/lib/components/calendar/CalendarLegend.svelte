<script lang="ts">
	import { type AppointmentTypeId, appointmentTypes } from "#lib/calendar/appointmentTypes.ts";
	import { appointmentTypeColors } from "#lib/calendar/colors.ts";

	const typeIds = Object.keys(appointmentTypes) as AppointmentTypeId[];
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
			{appointmentTypes[type].label}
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
</style>
