<script lang="ts">
	import type { Snippet } from "svelte";
	import type { ClassValue } from "svelte/elements";
	import { isSameDay } from "#lib/calendar/logic/dates.ts";
	import type { CalendarItem } from "#lib/calendar/logic/items.ts";
	import { clock } from "#lib/clock.svelte.ts";
	import DayBars from "#lib/components/calendar/DayBars.svelte";

	type Props = {
		day: Date;
		appointments: CalendarItem[];
		label: string;
		pressed?: boolean;
		class?: ClassValue;
		onclick: () => void;
		aboveNumber?: Snippet;
		children?: Snippet;
	};

	const { day, appointments, label, pressed, class: viewClass, onclick, aboveNumber, children }: Props = $props();
</script>

<button
	type="button"
	class={["ds-button day-button", viewClass]}
	data-variant="tertiary"
	aria-label={label}
	aria-current={isSameDay(day, clock.now) ? "date" : undefined}
	aria-pressed={pressed}
	{onclick}
>
	{@render aboveNumber?.()}
	<span
		class="day-number"
		style:--digits={String(day.getDate()).length}
	>
		{day.getDate()}
	</span>
	<DayBars {appointments} />
	{@render children?.()}
</button>

<style>
	.day-button {
		--dsc-button-size: auto;
		--dsc-button-color: var(--ds-color-neutral-text-default);
		--dsc-button-background--hover: var(--ds-color-surface-tinted);
		--dsc-button-background--active: transparent;
		flex-direction: column;
		gap: 0.125rem;
		width: auto;
		height: auto;
	}

	.day-number {
		display: grid;
		flex: none;
		place-items: center;
		width: var(--day-number-size, 1.9rem);
		height: var(--day-number-size, 1.9rem);
		border-radius: 50%;
		font-size: 0.875rem;
		line-height: 1;
		font-variant-numeric: tabular-nums;
	}

	[aria-current="date"] > .day-number {
		background: var(--ds-color-neutral-base-default);
		color: var(--ds-color-neutral-base-contrast-default);
	}

	@media (width < 57.5rem) {
		[aria-pressed="true"] > .day-number {
			border: 2px solid var(--ds-color-neutral-border-default);
		}
	}
</style>
