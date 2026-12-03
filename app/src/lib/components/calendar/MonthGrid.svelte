<script lang="ts">
	import { getMonthGridDays, isSameDay, today } from "#lib/calendar/logic/dates.ts";
	import { formatTitle } from "#lib/calendar/logic/period.ts";

	type Props = {
		// The selected day. The grid shows the month this day is in
		date: Date;
		onselect: (date: Date) => void;
	};

	const { date, onselect }: Props = $props();

	const weekdays = ["Man", "Tir", "Ons", "Tor", "Fre", "Lør", "Søn"];
	const days = $derived(getMonthGridDays(date.getFullYear(), date.getMonth()));
	const now = today();
</script>

<div class="grid-month">
	{#each weekdays as weekday}
		<!-- Screen readers get the weekday from each day's aria-label instead -->
		<span
			class="weekday"
			aria-hidden="true"
		>
			{weekday}
		</span>
	{/each}

	{#each days as day, index (index)}
		{#if day}
			<button
				type="button"
				class="day"
				aria-label={formatTitle({ level: "day", date: day })}
				aria-current={isSameDay(day, now) ? "date" : undefined}
				aria-pressed={isSameDay(day, date)}
				onclick={() => onselect(day)}
			>
                <span class="day-number">
                    {day.getDate()}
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
		grid-template-columns: repeat(7, 1fr);
		/* One header row, then six rows of days that share the space but never get lower than 2rem */
		grid-template-rows: auto repeat(6, minmax(2rem, 1fr));
		gap: 0.25rem;
		height: 100%;
	}

	.weekday {
		text-align: center;
		font-size: 0.875rem;
		opacity: 0.7;
	}

	.day {
		display: flex;
		align-items: flex-start;
		justify-content: center;
		padding: 0.25rem;
		border: none;
		border-radius: 0.5rem;
		background: none;
		color: inherit;
		font: inherit;
		cursor: pointer;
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
        background: var(--ds-color-brand1-surface-active);
    }

    .day[aria-pressed="true"] .day-number {
        background: var(--ds-color-brand1-base-contrast-default);
        color: var(--ds-color-base-contrast-default);
    }
</style>
