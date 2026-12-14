<script lang="ts">
	import { layerColors } from "#lib/calendar/colors.ts";
	import { type CalendarItem, formatTimeRange, getItemsInLayer } from "#lib/calendar/logic/items.ts";

	type Props = {
		/** One day's segments, as from groupByDay */
		items: CalendarItem[];
		/** In the page's side column (wide desktop), instead of the row above the day */
		wide?: boolean;
	};

	const { items, wide = false }: Props = $props();

	const shifts = $derived(getItemsInLayer(items, "workHours"));
</script>

<section
	class="work-hours pg-panel"
	class:wide
	style:--band-color={layerColors.workHours.background}
	aria-labelledby="work-hours-title"
>
	<h2
		id="work-hours-title"
		class="ds-heading"
		data-size="2xs"
	>
		Arbeidstid
	</h2>

	<ul class="ds-list--unstyled">
		{#each shifts as shift (shift.id)}
			<li>
				<span
					class="swatch pg-band-{shift.kind}"
					aria-hidden="true"
				></span>
				{shift.label}
				<span class="time">{formatTimeRange(shift)}</span>
			</li>
		{:else}
			<li class="pg-subtle">Ingen arbeidstid planlagt</li>
		{/each}
	</ul>
</section>

<style>
	.work-hours {
		font-size: 0.875rem;
	}

	h2 {
		display: none;
	}

	ul {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 1rem;
	}

	li {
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

	@media (width >= 57.5rem) {
		.work-hours {
			display: flex;
			flex-direction: column;
			gap: 1rem;
			padding: 1rem;
		}

		h2 {
			display: block;
		}

		.wide {
			align-self: start;
		}

		.wide ul {
			flex-direction: column;
			gap: 0.5rem;
		}

		.wide .time {
			margin-inline-start: auto;
		}
	}
</style>
