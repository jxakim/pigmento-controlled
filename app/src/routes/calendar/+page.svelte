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
	import WeekList from "#lib/components/calendar/week/WeekList.svelte";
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
	const hasSidePanel = $derived(period.level === "month" || period.level === "day");

	let previous = $state<Period>();

	afterNavigate((navigation) => {
		if (navigation.type !== "goto") {
			previous = undefined;
		}
	});

	// Wide layout: the toolbar on one row over the full width, and the day card or work hours in a column to
	// the right of the view. Chosen when the toolbar fits on one row and the view still gets enough room next
	// to the column, instead of at a fixed screen width (titles differ a lot in length). The room is checked
	// in the week view too, which has no column, so every view switches layout at the same width
	const sidePanelRem = 24;
	const columnGapRem = 1.5;
	/** The narrowest the month grid or time grid may get next to the column */
	const minViewRem = 32;

	const desktop = new MediaQuery("width >= 57.5rem");
	let bodyWidth = $state(0);
	let toolbarOneRowWidth = $state(0);

	const wide = $derived.by(() => {
		if (!desktop.current || toolbarOneRowWidth === 0) return false;
		const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
		const viewFits = bodyWidth >= (minViewRem + columnGapRem + sidePanelRem) * rem;
		return bodyWidth >= toolbarOneRowWidth && viewFits;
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
	class:month={period.level === "month"}
	class:side-panel={hasSidePanel}
	style:--side-panel-width="{sidePanelRem}rem"
	style:--column-gap="{columnGapRem}rem"
>
	<!-- Under the title on desktop. On mobile there's no room next to the arrows, so it goes above the view -->
	{#snippet legend()}
		<CalendarLegend {appointments} />
	{/snippet}

	<CalendarToolbar
		{period}
		backLevel={previous?.level}
		bind:oneRowWidth={toolbarOneRowWidth}
		oneRow={wide}
		belowTitle={showLegend && desktop.current ? legend : undefined}
		onnavigate={navigate}
		onback={goBack}
	/>

	<div
		class="body"
		bind:clientWidth={bodyWidth}
	>
		{#if showLegend && !desktop.current}
			<CalendarLegend {appointments} />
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
					showPills={wide}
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
			{:else if period.level === "week"}
				<WeekList
					days={getDaysInRange(range.start, range.end)}
					{itemsByDay}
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
	}

	@media (width >= 57.5rem) {
		.calendar {
			padding: 2rem 2rem 1rem;
		}

		.month .body {
			display: grid;
			grid-template-rows: minmax(0, 1fr) 12rem;
		}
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
