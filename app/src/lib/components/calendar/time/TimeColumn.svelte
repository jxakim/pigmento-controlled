<script lang="ts">
	import { getItemColor, layerColors } from "#lib/calendar/colors.ts";
	import { type CalendarItem, formatTimeRange } from "#lib/calendar/logic/items.ts";
	import {
		endMinutes,
		type Hours,
		isWithinHours,
		layoutOverlaps,
		startMinutes,
		toPercent,
	} from "#lib/calendar/logic/timeGrid.ts";

	type Props = {
		items: CalendarItem[];
		hours: Hours;
		/** Minutes since midnight, only when this column is today */
		nowMinutes?: number;
		/** The day picked in the week */
		selected?: boolean;
		/** What the column's button says to a screen reader, when it can be selected */
		label?: string;
		onselect?: () => void;
	};

	const { items, hours, nowMinutes, selected, label, onselect }: Props = $props();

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
	class:selected={selected}
	class:selectable={onselect}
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
			<div class="item-content">
				<strong class="pg-truncate">{item.label}</strong>
				<span class="pg-truncate">{formatTimeRange(item)}</span>
			</div>
		</div>
	{/each}

	{#if nowMinutes !== undefined && isWithinHours(nowMinutes, hours)}
		<div
			class="now"
			style:top="{toPercent(nowMinutes, hours)}%"
			aria-hidden="true"
		></div>
	{/if}

	{#if onselect}
		<button
			type="button"
			class="select-day"
			aria-label={label}
			aria-pressed={selected}
			onclick={onselect}
		></button>
	{/if}
</div>

<style>
	.now {
		position: absolute;
		inset-inline: 0;
		height: 2px;
		background: var(--ds-color-danger-base-default);
		translate: 0 -50%;
	}

	.now::before {
		content: "";
		position: absolute;
		top: 50%;
		left: 0;
		width: 0.5rem;
		height: 0.5rem;
		border-radius: 50%;
		background: inherit;
		translate: -50% -50%;
	}

	.time-column {
		position: relative;
		height: 100%;
		background: repeating-linear-gradient(
			to bottom,
			var(--pg-grid-line) 0 1px,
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
		container-type: size;
		overflow: hidden;
		padding-inline: 0.375rem;
		border: 1px solid transparent;
		border-radius: var(--ds-border-radius-md);
		background-clip: padding-box;
		font-size: 0.75rem;
	}

	/* Short items: label and time on one line, centred in the item's height */
	.item-content {
		display: flex;
		align-items: center;
		gap: 0.25rem;
		height: 100%;
	}

	/* Tall enough for two lines: the time goes under the label, from the top */
	@container (height >= 2.25rem) {
		.item-content {
			flex-direction: column;
			align-items: stretch;
			gap: 0;
			padding-block: 0.125rem;
		}
	}

	.select-day {
		position: absolute;
		inset: 0;
		padding: 0;
		border: 0;
		background: transparent;
		cursor: pointer;
	}

	/* Inside the column, so the neighbouring columns don't cover it */
	.select-day:focus-visible {
		outline: 2px solid var(--ds-color-focus-outer);
		outline-offset: -2px;
	}

	/* The same as a day in the month grid: tinted on hover, a border around the selected day */
	.selected {
		outline: 1px solid var(--ds-color-base-default);
		outline-offset: -1px;
	}

	@media (hover: hover) and (pointer: fine) {
		.selectable:hover {
			background-color: var(--ds-color-surface-tinted);
		}
	}
</style>
