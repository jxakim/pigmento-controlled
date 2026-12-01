<script lang="ts">
	import { formatAddress, parseAddress } from "#lib/calendar/logic/address.ts";
	import { formatIsoDate, today } from "#lib/calendar/logic/dates.ts";
	import { levels, move, type Period } from "#lib/calendar/logic/period.ts";
	import CalendarToolbar from "#lib/components/calendar/CalendarToolbar.svelte";
	import { goto } from "$app/navigation";
	import { page } from "$app/state";

	const period: Period = $derived(parseAddress(page.url.searchParams) ?? { level: "month", date: today() });

	function show(next: Period) {
		goto(formatAddress(next), { replace: true, reset: false });
	}
</script>

<div class="calendar">
	<CalendarToolbar
		{period}
		onnavigate={show}
	/>
	<section class="view">{period.level}-visning kommer her</section>
</div>
