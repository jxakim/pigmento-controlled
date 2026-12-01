<script lang="ts">
    import { goto } from "$app/navigation";
    import { page } from "$app/state";
    import { formatAddress, parseAddress } from "#lib/calendar/logic/address.ts";
    import { formatIsoDate } from "#lib/calendar/logic/dates.ts";
    import { levels, move, type Period } from "#lib/calendar/logic/period.ts";

    function today(): Date {
        const now = new Date();
        return new Date(now.getFullYear(), now.getMonth(), now.getDate());
    }

    const period: Period = $derived(parseAddress(page.url.searchParams) ?? { level: "month", date: today() });

    function show(next: Period) {
        goto(formatAddress(next), { replace: true, reset: false });
    }
</script>

<div class="calendar">
	<p>{period.level} · {formatIsoDate(period.date)}</p>

	<button type="button" onclick={() => show(move(period, -1))}>‹</button>
	<button type="button" onclick={() => show({ level: period.level, date: today() })}>I dag</button>
	<button type="button" onclick={() => show(move(period, 1))}>›</button>

	{#each levels as level}
		<button type="button" onclick={() => show({ level, date: period.date })}>{level}</button>
	{/each}
</div>