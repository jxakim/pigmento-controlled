<script lang="ts">
	import { type AppointmentTypeId, appointmentTypes } from "#lib/calendar/appointmentTypes.ts";
	import { appointmentTypeColors } from "#lib/calendar/colors.ts";
	import type { CalendarItem } from "#lib/calendar/logic/items.ts";

	type Props = {
		appointments: CalendarItem[];
		/** In the page's side column (wide desktop), instead of the low row under the grid */
		wide?: boolean;
	};

	const { appointments, wide = false }: Props = $props();

	const typeIds = Object.keys(appointmentTypes) as AppointmentTypeId[];

	function count(type: AppointmentTypeId): number {
		return appointments.filter((appointment) => appointment.kind === type).length;
	}
</script>

<section
	class="legend pg-panel"
	class:wide
	aria-labelledby="legend-title"
>
	<div class="summary">
		<h2
			id="legend-title"
			class="ds-heading"
			data-size="2xs"
		>
			Fordeling
		</h2>
		<p class="pg-subtle">{appointments.length} {appointments.length === 1 ? "avtale" : "avtaler"}</p>
		<div
			class="bar"
			aria-hidden="true"
		>
			{#each typeIds as type (type)}
				<span
					style:flex-grow={count(type)}
					style:background={appointmentTypeColors[type].background}
				></span>
			{/each}
		</div>
	</div>

	<ul class="ds-list--unstyled">
		{#each typeIds as type (type)}
			<li>
				<span
					class="pg-dot"
					style:--dot-color={appointmentTypeColors[type].background}
					aria-hidden="true"
				></span>
				{appointmentTypes[type].label}
				<span class="count">{count(type)}</span>
			</li>
		{/each}
	</ul>
</section>

<style>
	.legend {
		font-size: 0.875rem;
	}

	ul {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 1rem;
		color: var(--ds-color-text-default);
	}

	li {
		display: flex;
		align-items: center;
		gap: 0.375rem;
	}

	.summary,
	.count {
		display: none;
	}

	@media (width >= 57.5rem) {
		.legend {
			display: flex;
			flex-direction: column;
			gap: 1rem;
			padding: 1rem;
		}

		.summary {
			display: flex;
			flex-direction: column;
			gap: 0.5rem;
		}

		.bar {
			display: flex;
			height: 0.5rem;
			overflow: hidden;
			border-radius: var(--ds-border-radius-full);
			background: var(--ds-color-surface-tinted);
		}

		ul {
			flex-direction: column;
			gap: 0.5rem;
			color: inherit;
		}

		.count {
			display: inline;
			font-variant-numeric: tabular-nums;
		}
	}

	@media (width >= 57.5rem) {
		.wide .count {
			margin-left: auto;
		}

		.legend:not(.wide) {
			overflow: hidden;
		}

		.legend:not(.wide) ul {
			flex-direction: row;
			flex-wrap: wrap;
			gap: 0.5rem 1.25rem;
		}

		.legend:not(.wide) .count {
			color: var(--ds-color-text-subtle);
		}
	}
</style>
