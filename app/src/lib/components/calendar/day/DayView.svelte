<script lang="ts">
	import { formatIsoDate, isSameDay } from "#lib/calendar/logic/dates.ts";
	import type { CalendarItem } from "#lib/calendar/logic/items.ts";
	import { defaultHours, type Hours } from "#lib/calendar/logic/timeGrid.ts";
	import TimeAxis from "#lib/components/calendar/day/TimeAxis.svelte";
	import TimeColumn from "#lib/components/calendar/day/TimeColumn.svelte";

	type Props = {
		date: Date;
		items: CalendarItem[];
		hours: Hours;
	};

	const { date, items, hours }: Props = $props();

	let now = $state(new Date());

	$effect(() => {
		const timer = setInterval(() => {
			now = new Date();
		}, 60_000);

		return () => clearInterval(timer);
	});

	const nowMinutes = $derived(isSameDay(date, now) ? now.getHours() * 60 + now.getMinutes() : undefined);
</script>

<!-- A new element per day: iOS can leave a reused one stuck scrolled when a short day replaces a long one mid-scroll -->
{#key formatIsoDate(date)}
	<div
		class="time-grid pg-panel"
		style:--hours={hours.end - hours.start}
		style:--default-hours={defaultHours.end - defaultHours.start}
	>
		<TimeAxis {hours} />
		<TimeColumn
			{items}
			{hours}
			{nowMinutes}
		/>
	</div>
{/key}

<style>
	.time-grid {
		--time-axis-width: 2rem;
		display: grid;
		grid-template-columns: auto 1fr;
		grid-template-rows: calc(100% * var(--hours) / var(--default-hours));
		height: 100%;
		overflow-y: auto;
		touch-action: pan-y;
		padding-block: 0.75rem;
		padding-inline-end: 0.5rem;
	}
</style>
