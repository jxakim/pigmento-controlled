<script lang="ts">
	import { getItemColor } from "#lib/calendar/colors.ts";
	import type { CalendarItem } from "#lib/calendar/logic/items.ts";

	type Props = {
		appointments: CalendarItem[];
	};

	const { appointments }: Props = $props();

	const maxBars = 3;

	// One bar per colour, so three tattoos on one day give one bar
	const colors = $derived([...new Set(appointments.map((item) => getItemColor(item).background))].slice(0, maxBars));
</script>

<!-- Always as high as the most bars, also when empty, so every day is the same height -->
<span
	class="day-bars"
	style:--max-bars={maxBars}
	aria-hidden="true"
>
	{#each colors as color (color)}
		<span
			class="bar"
			style:background={color}
		></span>
	{/each}
</span>

<style>
	.day-bars {
		--bar-height: 4px;
		--bar-gap: 2px;
		display: flex;
		flex: none;
		flex-direction: column;
		align-items: center;
		gap: var(--bar-gap);
		height: calc(var(--max-bars) * var(--bar-height) + (var(--max-bars) - 1) * var(--bar-gap));
	}

	.bar {
		width: 1.25rem;
		height: var(--bar-height);
		border-radius: var(--bar-height);
	}
</style>
