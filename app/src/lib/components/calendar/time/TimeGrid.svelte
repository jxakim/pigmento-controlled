<script lang="ts">
	import { formatIsoDate, getWeekdayName, isSameDay } from "#lib/calendar/logic/dates.ts";
	import {
		type CalendarItem,
		describeDayStatus,
		describeItems,
		getItemsInLayer,
		getItemsOnDay,
	} from "#lib/calendar/logic/items.ts";
	import { formatDayLabel } from "#lib/calendar/logic/period.ts";
	import { defaultHours, type Hours } from "#lib/calendar/logic/timeGrid.ts";
	import { clock } from "#lib/clock.svelte.ts";
	import DayBars from "#lib/components/calendar/DayBars.svelte";
	import TimeAxis from "#lib/components/calendar/time/TimeAxis.svelte";
	import TimeColumn from "#lib/components/calendar/time/TimeColumn.svelte";

	type Props = {
		/** One column per day: one for the day view, seven for the week */
		days: Date[];
		itemsByDay: Map<string, CalendarItem[]>;
		hours: Hours;
		/** Week only: shows a header per day that opens it */
		onopenday?: (date: Date) => void;
	};

	const { days, itemsByDay, hours, onopenday }: Props = $props();

	const now = $derived(clock.now);

	function getNowMinutes(day: Date): number | undefined {
		return isSameDay(day, now) ? now.getHours() * 60 + now.getMinutes() : undefined;
	}
</script>

<!-- A new element per period: iOS can leave a reused one stuck scrolled when a short period replaces a long one mid-scroll -->
{#key formatIsoDate(days[0])}
	<div
		class="time-grid pg-panel"
		class:with-day-headers={onopenday !== undefined}
		data-color="neutral"
		style:--days={days.length}
		style:--hours={hours.end - hours.start}
		style:--default-hours={defaultHours.end - defaultHours.start}
	>
		{#if onopenday}
			<span class="corner"></span>
			{#each days as day (formatIsoDate(day))}
				{@const appointments = getItemsInLayer(getItemsOnDay(itemsByDay, day), "appointments")}
				<div class="day-header">
					<button
						type="button"
						class="ds-button pg-day-button day-header-button"
						data-variant="tertiary"
						aria-label={formatDayLabel(day, false, describeItems(appointments))}
						aria-current={isSameDay(day, now) ? "date" : undefined}
						onclick={() => onopenday(day)}
					>
						<span class="pg-overline pg-subtle">{getWeekdayName(day)}</span>
						<span
							class="pg-day-number day-number"
							style:--digits={String(day.getDate()).length}
						>
							{day.getDate()}
						</span>
						<DayBars {appointments} />
						<span class="summary pg-subtle pg-truncate">{describeDayStatus(appointments)}</span>
					</button>
				</div>
			{/each}
		{/if}

		<TimeAxis {hours} />
		{#each days as day (formatIsoDate(day))}
			<TimeColumn
				items={getItemsOnDay(itemsByDay, day)}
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

	.time-grid > :global(.time-column + .time-column),
	.day-header + .day-header {
		border-inline-start: 1px solid var(--pg-grid-line);
	}

	@media (width >= 57.5rem) {
		.time-grid {
			grid-template-rows: minmax(0, 1fr);
			overflow-y: visible;
		}

		.day-header-button {
			--dsc-button-padding: 0.5rem 0.875rem;
			align-items: flex-start;
			width: 100%;
		}

		/* Pulled left by the space between the circle and the digits, so the digits line up with the text
		   above and below. Tabular digits are 1ch wide each */
		.day-number {
			--day-number-size: 2.5rem;
			margin-inline-start: calc((var(--day-number-size) - var(--digits) * 1ch) / -2);
			font-size: 1.5rem;
			font-weight: 700;
		}

		.summary {
			max-width: 100%;
			font-size: 0.75rem;
		}

		.with-day-headers {
			grid-template-rows: auto minmax(0, 1fr);
		}
	}
</style>
