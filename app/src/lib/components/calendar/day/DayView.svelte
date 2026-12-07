<script lang="ts">
	import type { CalendarItem } from "#lib/calendar/logic/items.ts";
	import { defaultHours, type Hours } from "#lib/calendar/logic/timeGrid.ts";
	import TimeAxis from "#lib/components/calendar/day/TimeAxis.svelte";
	import TimeColumn from "#lib/components/calendar/day/TimeColumn.svelte";

	type Props = {
		items: CalendarItem[];
		hours: Hours;
	};

	const { items, hours }: Props = $props();
</script>

<div
	class="time-grid pg-panel"
	style:--hours={hours.end - hours.start}
	style:--default-hours={defaultHours.end - defaultHours.start}
>
	<TimeAxis {hours} />
	<TimeColumn
		{items}
		{hours}
	/>
</div>

<style>
	.time-grid {
		--time-axis-width: 2rem;
		display: grid;
		grid-template-columns: auto 1fr;
		grid-template-rows: calc(100% * var(--hours) / var(--default-hours));
		height: 100%;
		overflow-y: auto;
		padding-block: 0.75rem;
		padding-inline-end: 0.5rem;
	}
</style>
