<script lang="ts">
	import { formatAddress, parseAddress } from "#lib/calendar/logic/address.ts";
	import { today } from "#lib/calendar/logic/dates.ts";
	import { getParent, type Period } from "#lib/calendar/logic/period.ts";
	import CalendarToolbar from "#lib/components/calendar/CalendarToolbar.svelte";
	import { goto } from "$app/navigation";
	import { page } from "$app/state";

	const period: Period = $derived(parseAddress(page.url.searchParams) ?? { level: "month", date: today() });

	// Back always goes one level up, to the period the current date is in (day → week → month → year)
	const parent = $derived(getParent(period));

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
	<section class="view">{period.level}-visning kommer her</section>
</div>
