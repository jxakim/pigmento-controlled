<script lang="ts">
	import { formatIsoDate, isSameDay, weekdayNames } from "#lib/calendar/logic/dates.ts";
	import type { CalendarItem } from "#lib/calendar/logic/items.ts";
	import { formatTitle } from "#lib/calendar/logic/period.ts";
	import { defaultHours, type Hours } from "#lib/calendar/logic/timeGrid.ts";
	import TimeAxis from "#lib/components/calendar/time/TimeAxis.svelte";
	import TimeColumn from "#lib/components/calendar/time/TimeColumn.svelte";

	type Props = {
		/** One column per day: one for the day view, seven for the week */
		days: Date[];
		itemsByDay: Map<string, CalendarItem[]>;
		hours: Hours;
		/** The day picked in the week: pressing it again opens it */
		selected?: Date;
		/** Week view selection */
		onselect?: (date: Date) => void;
	};

	const { days, itemsByDay, hours, selected, onselect }: Props = $props();

	const hasHeader = $derived(days.length > 1);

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
		class:has-header={hasHeader}
		data-color="neutral"
		style:--days={days.length}
		style:--hours={hours.end - hours.start}
		style:--default-hours={defaultHours.end - defaultHours.start}
	>
		{#if hasHeader}
			<span class="corner"></span>
			{#each days as day (formatIsoDate(day))}
				<button
					type="button"
					class="ds-button day-header"
					data-variant="tertiary"
					data-size="sm"
					aria-label={formatTitle({ level: "day", date: day }) + (isSameDay(selected, day) ? ". Trykk igjen for å åpne dagen" : "")}
					aria-pressed={isSameDay(selected, day)}
					aria-current={isSameDay(day, now) ? "date" : undefined}
					onclick={() => onselect?.(day)}
				>
					{weekdayNames[(day.getDay() + 6) % 7]}
					<span class="day-number">{day.getDate()}</span>
				</button>
			{/each}
		{/if}

		<TimeAxis {hours} />
		{#each days as day (formatIsoDate(day))}
			<TimeColumn
				items={itemsByDay.get(formatIsoDate(day)) ?? []}
				{hours}
				nowMinutes={getNowMinutes(day)}
				selected={isSameDay(selected, day)}
				onselect={hasHeader ? () => onselect?.(day) : undefined}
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

		/* Hover, today and the selected day look the same as the cells in the month grid */
		.day-header {
			--dsc-button-color: var(--ds-color-neutral-text-default);
			--dsc-button-background--hover: var(--ds-color-surface-tinted);
			--dsc-button-background--active: var(--dsc-button-background--hover);
			gap: 0.375rem;
			width: auto;
		}

		.day-header[aria-pressed="true"] {
			--dsc-button-border-color: var(--ds-color-base-default);
		}

		.day-number {
			display: grid;
			place-items: center;
			width: 1.9rem;
			height: 1.9rem;
			border-radius: 50%;
			font-size: 0.875rem;
			line-height: 1;
			font-variant-numeric: tabular-nums;
		}

		.day-header[aria-current="date"] .day-number {
			background: var(--ds-color-neutral-base-default);
			color: var(--ds-color-neutral-base-contrast-default);
		}

		.has-header {
			grid-template-rows: auto minmax(0, 1fr);
			row-gap: 0.5rem;
		}
	}
</style>
