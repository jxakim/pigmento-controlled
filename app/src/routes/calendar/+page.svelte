<script lang="ts">
	import { MediaQuery } from "svelte/reactivity";
	import { formatAddress, parseAddress } from "#lib/calendar/logic/address.ts";
	import { formatIsoDate, getDaysInRange, isSameDay, today } from "#lib/calendar/logic/dates.ts";
	import { groupByDay } from "#lib/calendar/logic/items.ts";
	import { getRange, move, type Period } from "#lib/calendar/logic/period.ts";
	import { getVisibleHours } from "#lib/calendar/logic/timeGrid.ts";
	import { getVisibleLayers } from "#lib/calendar/state/layerRegistry.svelte.ts";
	import { swipe } from "#lib/calendar/swipe.ts";
	import CalendarLegend from "#lib/components/calendar/CalendarLegend.svelte";
	import CalendarToolbar from "#lib/components/calendar/CalendarToolbar.svelte";
	import WorkHoursCard from "#lib/components/calendar/day/WorkHoursCard.svelte";
	import DayCard from "#lib/components/calendar/month/DayCard.svelte";
	import MonthGrid from "#lib/components/calendar/month/MonthGrid.svelte";
	import TimeGrid from "#lib/components/calendar/time/TimeGrid.svelte";
	import { afterNavigate, goto } from "$app/navigation";
	import { page } from "$app/state";

	const period: Period = $derived(parseAddress(page.url.searchParams) ?? { level: "month", date: today() });

	const range = $derived(getRange(period));
	const layers = $derived(getVisibleLayers());
	const items = $derived(layers.flatMap((layer) => layer.getItems(range)));
	const itemsByDay = $derived(groupByDay(items));
	const appointments = $derived(items.filter((item) => item.layer === "appointments"));
	const hours = $derived(getVisibleHours(items, range));
	const dayItems = $derived(itemsByDay.get(formatIsoDate(period.date)) ?? []);
	const showLegend = $derived(period.level === "month" || period.level === "day" || period.level === "week");

	let previous = $state<Period>();

	afterNavigate((navigation) => {
		if (navigation.type !== "goto") {
			previous = undefined;
		}
	});

	// Wide layout: the legend and day card in a column to the right of the grid, with the toolbar on one row
	// above the grid. Chosen when that row fits next to the column, instead of at a fixed screen width, so
	// the toolbar's actions and the column always move down together (titles differ a lot in length)
	const sidePanelRem = 20;
	const columnGapRem = 1.5;

	const desktop = new MediaQuery("width >= 57.5rem");
	let bodyWidth = $state(0);
	let toolbarOneRowWidth = $state(0);

	const wide = $derived.by(() => {
		if (!desktop.current || toolbarOneRowWidth === 0) return false;
		const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
		return bodyWidth - (sidePanelRem + columnGapRem) * rem >= toolbarOneRowWidth;
	});

	function show(next: Period) {
		goto(formatAddress(next), { replace: true, reset: false });
	}

	function navigate(next: Period) {
		if (formatAddress(next) === formatAddress(period)) return;

		previous = period;
		show(next);
	}

	function goBack() {
		if (!previous) return;

		const previousPeriod = previous;
		previous = undefined;
		show(previousPeriod);
	}
</script>

<div
	class="calendar"
	class:wide
	class:side-panel={showLegend}
	style:--side-panel-width="{sidePanelRem}rem"
	style:--column-gap="{columnGapRem}rem"
>
	<CalendarToolbar
		{period}
		backLevel={previous?.level}
		{wide}
		bind:oneRowWidth={toolbarOneRowWidth}
		onnavigate={navigate}
		onback={goBack}
	/>

	<div
		class="body"
		bind:clientWidth={bodyWidth}
	>
		{#if showLegend}
			<CalendarLegend
				{appointments}
				{wide}
			/>
		{/if}

		{#if period.level === "day"}
			<WorkHoursCard
				items={dayItems}
				{wide}
			/>
		{/if}

		<section
			class="view"
			{@attach swipe((direction) => navigate(move(period, direction === "next" ? 1 : -1)))}
		>
			{#if period.level === "month"}
				<MonthGrid
					date={period.date}
					{itemsByDay}
					onselect={(date) => navigate({ level: isSameDay(date, period.date) ? "day" : "month", date })}
				/>
			{:else if period.level === "day"}
				<TimeGrid
					days={[period.date]}
					{itemsByDay}
					{hours}
				/>
			{:else if period.level === "week" && desktop.current}
				<TimeGrid
					days={getDaysInRange(range.start, range.end)}
					{itemsByDay}
					{hours}
					selected={period.date}
					onselect={(date) => navigate({ level: isSameDay(date, period.date) ? "day" : "week", date })}
				/>
			{:else}
				{period.level}-visning kommer her
			{/if}
		</section>

		{#if period.level === "month"}
			<DayCard
				date={period.date}
				items={dayItems}
				{wide}
				onopen={() => navigate({ level: "day", date: period.date })}
			/>
		{/if}
	</div>
</div>

<style>
	.body {
		display: flex;
		flex: 1;
		flex-direction: column;
		gap: var(--gap);
		min-height: 0;
	}

	.view {
		flex: 1;
		min-height: 0;
		overflow: hidden;

		/* Horizontal movement goes to the swipe, not the browser */
		touch-action: pan-y;
	}

	.calendar {
		--gap: 1.5rem;
		display: flex;
		flex-direction: column;
		gap: var(--gap);
		/* Exactly one screen high. On mobile, minus the bottom bar (the variable is 0 on desktop) */
		height: calc(100dvh - var(--pg-bottom-bar-space));
		padding: 1rem;
	}

	/* Low screens: less space between the parts, so the month grid fits without scrolling */
	@media (height < 45rem) {
		.calendar {
			--gap: 0.75rem;
		}
	}

	@media (width < 57.5rem) {
		.calendar {
			gap: 1rem;
		}

		.calendar > :global(.toolbar) {
			padding-block-end: 1rem;
			border-block-end: 1px solid var(--ds-color-neutral-border-subtle);
		}
	}

	@media (width >= 57.5rem) {
		.calendar {
			padding: 2rem 2rem 1rem;
			background: var(--pg-page-tinted);
		}

		.side-panel .body {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			grid-template-rows: 9rem minmax(0, 1fr);
			column-gap: var(--column-gap);
		}

		.side-panel .view {
			grid-column: 1 / -1;
			grid-row: 2;
		}
	}

	.wide.side-panel > :global(.toolbar) {
		margin-inline-end: calc(var(--side-panel-width) + var(--column-gap));
	}

	.wide.side-panel .body {
		display: grid;
		grid-template-columns: 1fr var(--side-panel-width);
		grid-template-rows: auto 1fr;
		column-gap: var(--column-gap);
	}

	.wide.side-panel .view {
		grid-column: 1;
		grid-row: 1 / 3;
	}
</style>
