<script lang="ts">
	import { formatAddress, parseAddress } from "#lib/calendar/logic/address.ts";
	import { formatIsoDate, isSameDay, today } from "#lib/calendar/logic/dates.ts";
	import { groupByDay } from "#lib/calendar/logic/items.ts";
	import { getParent, getRange, move, type Period } from "#lib/calendar/logic/period.ts";
	import { getVisibleLayers } from "#lib/calendar/state/layerRegistry.svelte.ts";
	import { swipe } from "#lib/calendar/swipe.ts";
	import CalendarLegend from "#lib/components/calendar/CalendarLegend.svelte";
	import CalendarToolbar from "#lib/components/calendar/CalendarToolbar.svelte";
	import DayCard from "#lib/components/calendar/month/DayCard.svelte";
	import MonthGrid from "#lib/components/calendar/month/MonthGrid.svelte";
	import { goto } from "$app/navigation";
	import { page } from "$app/state";

	const period: Period = $derived(parseAddress(page.url.searchParams) ?? { level: "month", date: today() });

	// Back always goes one level up, to the period the current date is in (day → week → month → year)
	const parent = $derived(getParent(period));

	const layers = $derived(getVisibleLayers());
	const items = $derived(layers.flatMap((layer) => layer.getItems(getRange(period))));
	const itemsByDay = $derived(groupByDay(items));
	const appointments = $derived(items.filter((item) => item.layer === "appointments"));

	function show(next: Period) {
		goto(formatAddress(next), { replace: true, reset: false });
	}

	function showParent() {
		if (parent) show(parent);
	}
</script>

<div class="calendar">
	<CalendarToolbar
		{period}
		backLevel={parent?.level}
		onnavigate={show}
		onback={showParent}
	/>
	<hr
		class="ds-divider top-divider"
		aria-hidden="true"
	>
	<div class="body">
		{#if period.level === "month"}
			<CalendarLegend {appointments} />
		{/if}
		<section
			class="view"
			{@attach swipe((direction) => show(move(period, direction === "next" ? 1 : -1)))}
		>
			{#if period.level === "month"}
				<MonthGrid
					date={period.date}
					{itemsByDay}
					onselect={(date) => show({ level: isSameDay(date, period.date) ? "day" : "month", date })}
				/>
			{:else}
				{period.level}-visning kommer her
			{/if}
		</section>
		{#if period.level === "month"}
			<DayCard
				date={period.date}
				items={itemsByDay.get(formatIsoDate(period.date)) ?? []}
				onopen={() => show({ level: "day", date: period.date })}
			/>
		{/if}
	</div>
</div>

<style>
	.body {
		display: flex;
		flex: 1;
		flex-direction: column;
		gap: inherit;
		min-height: 0;
	}

	.view {
		flex: 1;
		min-height: 0;
		overflow: auto;

		/* Let the browser scroll vertically, but leave horizontal movement to the swipe */
		touch-action: pan-y;
	}

	.calendar {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
		/* Exactly one screen high. On mobile, minus the bottom bar (the variable is 0 on desktop) */
		height: calc(100dvh - var(--pg-bottom-bar-space));
		padding: 1rem;
	}

	/* Low screens: less space between the parts, so the month grid fits without scrolling */
	@media (height < 45rem) {
		.calendar {
			gap: 0.75rem;
		}
	}

	@media (width >= 57.5rem) {
		.calendar {
			padding: 2rem 2rem 1rem;
		}

		.top-divider {
			display: none;
		}

		/* The grid takes the left column; the legend and day card fill the right one in their HTML order */
		.body {
			display: grid;
			grid-template-columns: 1fr 16rem;
			grid-template-rows: auto 1fr;
		}

		.view {
			grid-column: 1;
			grid-row: 1 / 3;
		}
	}
</style>
