<script lang="ts">
	import { formatAddress, parseAddress } from "#lib/calendar/logic/address.ts";
	import { formatIsoDate, today } from "#lib/calendar/logic/dates.ts";
	import { groupByDay } from "#lib/calendar/logic/items.ts";
	import { getParent, getRange, move, type Period } from "#lib/calendar/logic/period.ts";
	import { getVisibleLayers } from "#lib/calendar/state/layerRegistry.svelte.ts";
	import { swipe } from "#lib/calendar/swipe.ts";
	import CalendarLegend from "#lib/components/calendar/CalendarLegend.svelte";
	import CalendarToolbar from "#lib/components/calendar/CalendarToolbar.svelte";
	import DayPanel from "#lib/components/calendar/month/DayCard.svelte";
	import MonthGrid from "#lib/components/calendar/month/MonthGrid.svelte";
	import { goto } from "$app/navigation";
	import { page } from "$app/state";

	const period: Period = $derived(parseAddress(page.url.searchParams) ?? { level: "month", date: today() });

	// Back always goes one level up, to the period the current date is in (day → week → month → year)
	const parent = $derived(getParent(period));

	const layers = $derived(getVisibleLayers());
	const itemsByDay = $derived(groupByDay(layers.flatMap((layer) => layer.getItems(getRange(period)))));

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
		class="ds-divider"
		aria-hidden="true"
	>
	{#if period.level === "month"}
		<CalendarLegend {layers} />
	{/if}
	<section
		class="view"
		{@attach swipe((direction) => show(move(period, direction === "next" ? 1 : -1)))}
	>
		{#if period.level === "month"}
			<MonthGrid
				date={period.date}
				{itemsByDay}
				onselect={(date) => show({ level: "month", date })}
			/>
		{:else}
			{period.level}-visning kommer her
		{/if}
	</section>
	{#if period.level === "month"}
		<DayPanel
			date={period.date}
			items={itemsByDay.get(formatIsoDate(period.date)) ?? []}
			onopen={() => show({ level: "day", date: period.date })}
		/>
	{/if}
</div>

<style>
	.view {
		flex: 1;
		min-height: 0rem;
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
			padding: 2rem;
		}
	}
</style>
