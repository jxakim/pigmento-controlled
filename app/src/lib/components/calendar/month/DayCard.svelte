<script lang="ts">
	import { getItemColor, layerColors } from "#lib/calendar/colors.ts";
	import { type CalendarItem, formatDuration, formatTimeRange } from "#lib/calendar/logic/items.ts";
	import { formatDay } from "#lib/calendar/logic/period.ts";

	type Props = {
		date: Date;
		items: CalendarItem[];
		/** In the page's side column (wide desktop), instead of a low fixed-height card */
		wide?: boolean;
		onopen: () => void;
	};

	const { date, items, wide = false, onopen }: Props = $props();

	const shifts = $derived(items.filter((item) => item.layer === "workHours"));
	const appointments = $derived(items.filter((item) => item.layer === "appointments"));
</script>

<section
	class="day-panel"
	class:wide
	aria-labelledby="day-card-title"
>
	<hr
		aria-hidden="true"
		class="ds-divider"
	>
	<header class="day-panel-header">
		<h2
			id="day-card-title"
			class="ds-heading pg-truncate"
			data-size="md"
		>
			{formatDay(date)}
		</h2>
		<button
			type="button"
			class="ds-button"
			data-variant="tertiary"
			data-size="sm"
			data-icon
			aria-label="Åpne dagen"
			onclick={onopen}
		>
			<span
				class="material-symbols-outlined"
				aria-hidden="true"
			>
				chevron_right
			</span>
		</button>
	</header>

	<ul
		class="shifts ds-list--unstyled"
		style:--band-color={layerColors.workHours.background}
		aria-label="Arbeidstid"
	>
		{#each shifts as shift (shift.id)}
			<li>
				<span
					class="swatch pg-band-{shift.kind}"
					aria-hidden="true"
				></span>
				{shift.label}
				<span class="time">{formatTimeRange(shift)}</span>
				<span class="duration">· {formatDuration(shift)}</span>
			</li>
		{:else}
			<li class="pg-subtle">Ingen arbeidstid planlagt</li>
		{/each}
	</ul>

	{#if appointments.length > 0}
		<ul
			class="appointments ds-list--unstyled"
			aria-label="Avtaler"
		>
			{#each appointments as appointment (appointment.id)}
				{@const color = getItemColor(appointment)}
				<li
					class="appointment"
					style:--item-background={color.background}
					style:--item-text={color.text}
				>
					<span
						class="pg-dot"
						style:--dot-color={color.background}
						aria-hidden="true"
					></span>
					<span class="time">{formatTimeRange(appointment)}</span>
					<span class="label pg-truncate">{appointment.label}</span>
				</li>
			{/each}
		</ul>
	{:else}
		<p class="pg-subtle">Ingen avtaler</p>
	{/if}
</section>

<style>
	.day-panel {
		--dsc-card-padding: 1rem;
		/* ds-card puts space above every child; the gap below handles that instead */
		--dsc-card-content-margin-block: 0;
		display: flex;
		flex: none;
		flex-direction: column;
		gap: 1.5rem;
		/* Fixed height, so the grid above never jumps when another day is selected. The appointments
		   scroll inside it instead */
		height: 11rem;
		font-size: 0.875rem;
	}

	.day-panel-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		/* The button's own padding shouldn't make the header taller than the heading */
		margin-block: -0.375rem;
	}

	.day-panel-header .material-symbols-outlined {
		font-size: 1.25rem;
	}

	.shifts {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 1rem;
	}

	.shifts li {
		display: flex;
		align-items: center;
		gap: 0.375rem;
	}

	.swatch {
		width: 1rem;
		height: 0.75rem;
		border-radius: 2px;
	}

	.time {
		font-variant-numeric: tabular-nums;
	}

	.appointments {
		display: flex;
		flex: 1;
		flex-direction: column;
		gap: 0.4rem;
		min-height: 0;
		overflow-y: auto;
	}

	.appointment {
		display: flex;
		flex: none;
		flex-direction: column;
		gap: 0.125rem;
		padding: 1rem 1rem;
		border-radius: var(--ds-border-radius-md);
		background: var(--item-background);
		color: var(--item-text);
	}

	.label {
		order: -1;
		font-weight: bold;
	}

	.duration,
	.appointment .pg-dot,
	.ds-divider {
		display: none;
	}

	@media (width < 57.5rem) {
		.day-panel {
			gap: 0.25rem;
		}

		.ds-divider {
			display: block;
			flex: none;
			margin: 0 0 0.75rem;
		}

		.day-panel-header h2 {
			color: var(--ds-color-neutral-text-subtle);
			font-family: var(--pg-font-body);
			font-size: 0.75rem;
			font-weight: 500;
			letter-spacing: 0.08em;
			text-transform: uppercase;
		}

		.shifts {
			color: var(--ds-color-neutral-text-subtle);
		}

		.swatch {
			display: none;
		}

		.duration {
			display: inline;
		}

		.appointments,
		.day-panel > p {
			margin-block-start: 0.75rem;
		}

		.appointments {
			gap: 0.5rem;
		}

		.appointment {
			flex-direction: row;
			align-items: center;
			gap: 0.5rem;
			padding: 0.25rem 0;
			border-radius: 0;
			background: none;
			color: inherit;
		}

		.appointment .pg-dot {
			display: block;
		}

		.appointment .time {
			flex: none;
			font-weight: bold;
		}

		.label {
			order: 0;
			font-weight: normal;
		}
	}

	@media (height < 40rem) {
		.day-panel {
			--dsc-card-padding: 1rem 1rem;
			height: 9rem;
			gap: 0.5rem;
		}
	}

	@media (width >= 57.5rem) {
		.day-panel {
			height: auto;
		}

		.day-panel:not(.wide) .appointments {
			display: grid;
			grid-template-columns: repeat(auto-fill, minmax(12rem, 1fr));
			grid-auto-rows: max-content;
			overflow: hidden;
    }
	}

	.wide {
		align-self: start;
		min-height: 14rem;
		max-height: 100%;
	}
</style>
