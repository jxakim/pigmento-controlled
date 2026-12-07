<script lang="ts">
	import type { CalendarItem } from "#lib/calendar/logic/items.ts";
	import type { Hours } from "#lib/calendar/logic/timeGrid.ts";
	import TimeAxis from "#lib/components/calendar/day/TimeAxis.svelte";
	import TimeColumn from "#lib/components/calendar/day/TimeColumn.svelte";

	type Props = {
		items: CalendarItem[];
		hours: Hours;
	};

	const { items, hours }: Props = $props();
</script>

<div class="day-view">
	<div
		class="time-grid pg-panel"
		style:--hours={hours.end - hours.start}
	>
		<TimeAxis {hours} />
		<TimeColumn
			{items}
			{hours}
		/>
	</div>
</div>

<style>
	.day-view {
		--time-axis-width: 2rem;
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		height: 100%;
	}

	.time-grid {
		display: grid;
		grid-template-columns: auto 1fr;
		flex: 1;
		min-height: 0;
		padding-block: 0.75rem;
		padding-inline-end: 0.5rem;
	}
</style>
