<script lang="ts">
	import { formatIsoDate, isSameDay } from "#lib/calendar/logic/dates.ts";
	import type { CalendarItem } from "#lib/calendar/logic/items.ts";
	import { defaultHours, type Hours } from "#lib/calendar/logic/timeGrid.ts";
	import TimeAxis from "#lib/components/calendar/time/TimeAxis.svelte";
	import TimeColumn from "#lib/components/calendar/time/TimeColumn.svelte";

	type Props = {
		/** One column per day: one for the day view, seven for the week */
		days: Date[];
		itemsByDay: Map<string, CalendarItem[]>;
		hours: Hours;
	};

	const { days, itemsByDay, hours }: Props = $props();

	let now = $state(new Date());

	$effect(() => {
		const timer = setInterval(() => {
			now = new Date();
		}, 60_000);

		return () => clearInterval(timer);
	});

	function getNowMinutes(day: Date): number | undefined {
		return isSameDay(day, now) ? now.getHours() * 60 + now.getMinutes() : undefined;
	}
</script>

<!-- A new element per period: iOS can leave a reused one stuck scrolled when a short period replaces a long one mid-scroll -->
{#key formatIsoDate(days[0])}
	<div
		class="time-grid pg-panel"
		style:--days={days.length}
		style:--hours={hours.end - hours.start}
		style:--default-hours={defaultHours.end - defaultHours.start}
	>
		<TimeAxis {hours} />
		{#each days as day (formatIsoDate(day))}
			<TimeColumn
				items={itemsByDay.get(formatIsoDate(day)) ?? []}
				{hours}
				nowMinutes={getNowMinutes(day)}
			/>
		{/each}
	</div>
{/key}

<style>
	.time-grid {
		--time-axis-width: 2rem;
		display: grid;
		grid-template-columns: auto repeat(var(--days), minmax(0, 1fr));
		grid-template-rows: calc(100% * var(--hours) / var(--default-hours));
		height: 100%;
		overflow-y: auto;
		touch-action: pan-y;
		padding-block: 0.75rem;
		padding-inline-end: 1.5rem;
	}

	.time-grid > :global(.time-column + .time-column) {
		border-inline-start: 1px solid var(--pg-panel-border);
	}

	@media (width >= 57.5rem) {
		.time-grid {
			grid-template-rows: minmax(0, 1fr);
			overflow-y: visible;
		}
	}
</style>
