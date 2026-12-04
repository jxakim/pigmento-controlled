<script lang="ts">
	import { layerColors } from "#lib/calendar/colors.ts";
	import { formatIsoDate, getMonthGridDays, isSameDay, today } from "#lib/calendar/logic/dates.ts";
	import type { CalendarItem } from "#lib/calendar/logic/items.ts";
	import { formatTitle } from "#lib/calendar/logic/period.ts";

	type Props = {
		date: Date;
		itemsByDay: Map<string, CalendarItem[]>;
		onselect: (date: Date) => void;
	};

	const { date, itemsByDay, onselect }: Props = $props();

	const weekdays = ["Man", "Tir", "Ons", "Tor", "Fre", "Lør", "Søn"];
	const days = $derived(getMonthGridDays(date.getFullYear(), date.getMonth()));
	const now = today();

	function getLayers(items: CalendarItem[]): string[] {
		return [...new Set(items.map((item) => item.layer))];
	}

	function describeDay(day: Date, items: CalendarItem[]): string {
		const title = formatTitle({ level: "day", date: day });
		if (items.length === 0) return title;

		return `${title}, ${items.length} ${items.length === 1 ? "oppføring" : "oppføringer"}`;
	}
</script>

<div
	class="grid-month"
	data-color="neutral"
>
	{#each weekdays as weekday}
		<span
			class="weekday pg-subtle"
			aria-hidden="true"
		>
			{weekday}
		</span>
	{/each}

	{#each days as day, index (index)}
		{#if day}
			{@const items = itemsByDay.get(formatIsoDate(day)) ?? []}
			<button
				type="button"
				class="ds-button day"
				data-variant="tertiary"
				aria-label={describeDay(day, items)}
				aria-current={isSameDay(day, now) ? "date" : undefined}
				aria-pressed={isSameDay(day, date)}
				onclick={() => onselect(day)}
			>
				<span class="day-number">
					{day.getDate()}
				</span>
				<span
					class="dots"
					aria-hidden="true"
				>
					{#each getLayers(items) as layer (layer)}
						<span
							class="pg-dot"
							style:--dot-color={layerColors[layer]}
						></span>
					{/each}
				</span>
			</button>
		{:else}
			<span class="blank"></span>
		{/if}
	{/each}
</div>

<style>
	.grid-month {
		display: grid;
		grid-template-columns: repeat(7, minmax(0, 1fr));
		grid-template-rows: auto repeat(6, minmax(2rem, 1fr));
		gap: 0.25rem;
		height: 100%;
	}

	.weekday {
		text-align: center;
		font-size: 0.875rem;
	}

	.day {
		--dsc-button-size: auto;
		--dsc-button-padding: 0.375rem 0;
		--dsc-button-color: var(--ds-color-text-default);
		--dsc-button-background--active: transparent;
		flex-direction: column;
		justify-content: flex-start;
		gap: 0.125rem;
		width: auto;
		height: auto;
	}

	.day-number {
		display: grid;
		place-items: center;
		width: 1.75rem;
		height: 1.75rem;
		border-radius: 50%;
	}

	.day[aria-current="date"] .day-number {
		font-weight: bold;
		background: var(--ds-color-brand1-base-default);
	}

	.day[aria-pressed="true"] .day-number {
		background: var(--ds-color-base-default);
		color: var(--ds-color-base-contrast-default);
	}

	/* Always there, also when empty, so every cell has the same height */
	.dots {
		--dot-size: 0.375rem;
		display: flex;
		gap: 0.125rem;
		height: var(--dot-size);
	}

	/* Low screens (e.g. 375 × 667): smaller days, so six rows fit without scrolling */
	@media (height < 45rem) {
		.day {
			--dsc-button-padding: 0.125rem 0;
		}

		.day-number {
			width: 1.5rem;
			height: 1.5rem;
		}
	}
</style>
