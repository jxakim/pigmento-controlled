<script lang="ts">
	import { type Hours, toPercent } from "#lib/calendar/logic/timeGrid.ts";

	type Props = {
		hours: Hours;
	};

	const { hours }: Props = $props();

	const labels = $derived(Array.from({ length: hours.end - hours.start + 1 }, (_, index) => hours.start + index));
</script>

<!-- Hidden from screen readers: every appointment already says its own time -->
<div
	class="time-axis pg-subtle"
	aria-hidden="true"
>
	{#each labels as hour (hour)}
		<span style:top="{toPercent(hour * 60, hours)}%">{String(hour).padStart(2, "0")}</span>
	{/each}
</div>

<style>
	.time-axis {
		position: relative;
		width: var(--time-axis-width);
		font-size: var(--ds-body-xs-font-size);
		font-variant-numeric: tabular-nums;
	}

	span {
		position: absolute;
		inset-inline-end: 0.5rem;
		translate: 0 -50%;
	}
</style>
