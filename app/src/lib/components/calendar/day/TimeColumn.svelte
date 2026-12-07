<script lang="ts">
	import { getItemColor, layerColors } from "#lib/calendar/colors.ts";
	import { type CalendarItem, formatTimeRange } from "#lib/calendar/logic/items.ts";
	import { endMinutes, type Hours, layoutOverlaps, startMinutes, toPercent } from "#lib/calendar/logic/timeGrid.ts";

	type Props = {
		items: CalendarItem[];
		hours: Hours;
	};

	const { items, hours }: Props = $props();

	const bands = $derived(items.filter((item) => item.layer === "workHours"));
	const placed = $derived(layoutOverlaps(items.filter((item) => item.layer !== "workHours")));

	function top(item: CalendarItem): number {
		return toPercent(startMinutes(item), hours);
	}

	function height(item: CalendarItem): number {
		return toPercent(endMinutes(item), hours) - top(item);
	}
</script>

<div
	class="time-column"
	style:--hours={hours.end - hours.start}
	style:--band-color={layerColors.workHours.background}
>
	{#each bands as band (band.id)}
		<div
			class="band pg-band-{band.kind}"
			style:top="{top(band)}%"
			style:height="{height(band)}%"
			aria-hidden="true"
		></div>
	{/each}

	{#each placed as { item, column, columns } (item.id)}
		{@const color = getItemColor(item)}
		<div
			class="item"
			style:top="{top(item)}%"
			style:height="{height(item)}%"
			style:left="{(column / columns) * 100}%"
			style:width="{100 / columns}%"
			style:background-color={color.background}
			style:color={color.text}
		>
			<strong>{item.label}</strong>
			{formatTimeRange(item)}
		</div>
	{/each}
</div>

<style>
	.time-column {
		position: relative;
		height: 100%;
		background: repeating-linear-gradient(
			to bottom,
			var(--pg-panel-border) 0 1px,
			transparent 1px calc(100% / var(--hours))
		);
	}

	.band,
	.item {
		position: absolute;
	}

	.band {
		inset-inline: 0;
	}

	/* The transparent border, with the colour kept inside it, leaves a small gap between items that touch */
	.item {
		overflow: hidden;
		padding: 0.125rem 0.375rem;
		border: 1px solid transparent;
		border-radius: var(--ds-border-radius-md);
		background-clip: padding-box;
		font-size: 0.75rem;
	}
</style>
