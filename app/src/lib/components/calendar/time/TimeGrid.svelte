<script lang="ts">
	import { formatIsoDate, isSameDay, weekdayNames } from "#lib/calendar/logic/dates.ts";
	import type { CalendarItem } from "#lib/calendar/logic/items.ts";
	import { formatTitle } from "#lib/calendar/logic/period.ts";
	import { defaultHours, type Hours } from "#lib/calendar/logic/timeGrid.ts";
	import DayBars from "#lib/components/calendar/DayBars.svelte";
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

	function getAppointments(day: Date): CalendarItem[] {
		return (itemsByDay.get(formatIsoDate(day)) ?? []).filter((item) => item.layer === "appointments");
	}

	function describeAppointments(day: Date): string {
		const count = getAppointments(day).length;

		if (count === 0) return "Ledig";
		return `${count} ${count === 1 ? "avtale" : "avtaler"}`;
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
				<div
					class="day-header"
					aria-current={isSameDay(day, now) ? "date" : undefined}
				>
					<span class="weekday pg-subtle">{weekdayNames[(day.getDay() + 6) % 7]}</span>
					<span
						class="day-number"
						style:--digits={String(day.getDate()).length}
					>
						{day.getDate()}
					</span>
					<DayBars appointments={getAppointments(day)} />
					<span class="summary pg-subtle pg-truncate">{describeAppointments(day)}</span>
				</div>
			{/each}
		{/if}

		<TimeAxis {hours} />
		{#each days as day (formatIsoDate(day))}
			<TimeColumn
				items={itemsByDay.get(formatIsoDate(day)) ?? []}
				{hours}
				nowMinutes={getNowMinutes(day)}
				selected={isSameDay(selected, day)}
				label={formatTitle({ level: "day", date: day }) +
					(isSameDay(selected, day) ? ". Trykk igjen for å åpne dagen" : "")}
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

	.time-grid > :global(.time-column + .time-column),
	.day-header + .day-header {
		border-inline-start: 1px solid var(--pg-grid-line);
	}

	@media (width >= 57.5rem) {
		.time-grid {
			grid-template-rows: minmax(0, 1fr);
			overflow-y: visible;
		}

		.day-header {
			display: flex;
			flex-direction: column;
			align-items: flex-start;
			gap: 0.125rem;
			padding: 0.5rem 0.875rem;
		}

		.weekday {
			font-size: 0.75rem;
			letter-spacing: 0.05em;
			text-transform: uppercase;
		}

		/* Pulled left by the space between the circle and the digits, so the digits line up with the text
		   above and below. Tabular digits are 1ch wide each */
		.day-number {
			--size: 2.5rem;
			display: grid;
			place-items: center;
			width: var(--size);
			height: var(--size);
			margin-inline-start: calc((var(--size) - var(--digits) * 1ch) / -2);
			border-radius: 50%;
			font-size: 1.5rem;
			font-weight: 700;
			line-height: 1;
			font-variant-numeric: tabular-nums;
		}

		.summary {
			max-width: 100%;
			font-size: 0.75rem;
		}

		.day-header[aria-current="date"] .day-number {
			background: var(--ds-color-neutral-base-default);
			color: var(--ds-color-neutral-base-contrast-default);
		}

		.has-header {
			grid-template-rows: auto minmax(0, 1fr);
		}
	}
</style>
