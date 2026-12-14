<script lang="ts">
	import { type AppointmentTypeId, appointmentTypes } from "#lib/calendar/appointmentTypes.ts";
	import { getItemColor } from "#lib/calendar/colors.ts";
	import { formatIsoDate, isSameDay, today, weekdayNames } from "#lib/calendar/logic/dates.ts";
	import { type CalendarItem, formatTimeRange } from "#lib/calendar/logic/items.ts";
	import { formatCompact, formatTitle } from "#lib/calendar/logic/period.ts";
	import DayBars from "#lib/components/calendar/DayBars.svelte";

	type Props = {
		days: Date[];
		itemsByDay: Map<string, CalendarItem[]>;
		/** The day picked in the week: pressing it again opens it */
		selected: Date;
		onselect: (date: Date) => void;
	};

	const { days, itemsByDay, selected, onselect }: Props = $props();

	const now = today();

	const rows = $derived(
		days.map((day) => ({
			day,
			appointments: (itemsByDay.get(formatIsoDate(day)) ?? []).filter((item) => item.layer === "appointments"),
		})),
	);

	// Without a client the label already is the type, so it isn't repeated
	function getTypeLabel(item: CalendarItem): string | undefined {
		const type = appointmentTypes[item.kind as AppointmentTypeId]?.label;
		return type === item.label ? undefined : type;
	}
</script>

<div
	class="week-list"
	data-color="neutral"
>
	<div class="strip">
		{#each rows as { day, appointments }, index (formatIsoDate(day))}
			<button
				type="button"
				class="ds-button strip-day"
				data-variant="tertiary"
				aria-label={formatTitle({ level: "day", date: day }) +
					(isSameDay(selected, day) ? ". Trykk igjen for å åpne dagen" : "")}
				aria-current={isSameDay(day, now) ? "date" : undefined}
				aria-pressed={isSameDay(selected, day)}
				onclick={() => onselect(day)}
			>
				<span class="letter pg-subtle">{weekdayNames[index].charAt(0)}</span>
				<span class="day-number">{day.getDate()}</span>
				<DayBars {appointments} />
			</button>
		{/each}
	</div>

	<hr
		class="ds-divider"
		aria-hidden="true"
	>

	<ol class="days ds-list--unstyled">
		{#each rows as { day, appointments } (formatIsoDate(day))}
			<li class="day">
				<div class="day-header">
					<span class="day-title pg-subtle">{formatCompact({ level: "day", date: day })}</span>
					{#if appointments.length === 0}
						<span class="status pg-subtle pg-truncate">Ingen avtaler</span>
					{/if}
				</div>

				{#if appointments.length > 0}
					<ul class="appointments ds-list--unstyled">
						{#each appointments as item (item.id)}
							{@const color = getItemColor(item)}
							{@const type = getTypeLabel(item)}
							<li>
								<span
									class="card"
									style:background-color={color.background}
									style:color={color.text}
								>
									<span class="time">{formatTimeRange(item)}</span>
									<strong class="label pg-truncate">{item.label}</strong>
									{#if type}
										<span class="type pg-truncate">{type}</span>
									{/if}
								</span>
							</li>
						{/each}
					</ul>
				{/if}
			</li>
		{/each}
	</ol>
</div>

<style>
	.week-list {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		height: 100%;
	}

	.strip {
		display: grid;
		flex: none;
		grid-template-columns: repeat(7, minmax(0, 1fr));
	}

	/* The same as a day in the month grid */
	.strip-day {
		--dsc-button-size: auto;
		--dsc-button-padding: 0.25rem 0;
		--dsc-button-color: var(--ds-color-neutral-text-default);
		--dsc-button-background--hover: var(--ds-color-surface-tinted);
		--dsc-button-background--active: transparent;
		flex-direction: column;
		gap: 0.125rem;
		width: auto;
		height: auto;
	}

	.letter {
		font-size: 0.75rem;
	}

	.day-number {
		display: grid;
		place-items: center;
		width: 1.9rem;
		height: 1.9rem;
		border-radius: 50%;
		font-size: 0.875rem;
		line-height: 1;
		font-variant-numeric: tabular-nums;
	}

	.strip-day[aria-current="date"] .day-number {
		background: var(--ds-color-neutral-base-default);
		color: var(--ds-color-neutral-base-contrast-default);
	}

	.strip-day[aria-pressed="true"] .day-number {
		border: 2px solid var(--ds-color-neutral-border-default);
	}

	.ds-divider {
		flex: none;
		margin: 0;
	}
	
	.days {
		flex: 1;
		min-height: 0;
		overflow-y: auto;
		padding-inline-end: 0.75rem;
		scrollbar-gutter: stable;
	}

	.day {
		padding-block: 0.25rem;
	}

	.day-header {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		height: 1.75rem;
	}

	/* The same as the day card's heading on mobile */
	.day-title {
		flex: none;
		font-size: 0.75rem;
		font-weight: 500;
		letter-spacing: 0.08em;
		text-transform: uppercase;
	}

	.status {
		font-size: 0.875rem;
	}

	.appointments {
		display: flex;
		flex-direction: column;
		gap: 0.375rem;
	}

	.card {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		height: 2.375rem;
		padding-inline: 0.875rem;
		border-radius: var(--ds-border-radius-md);
		font-size: 0.875rem;
	}

	.time {
		flex: none;
		font-variant-numeric: tabular-nums;
	}

	.label {
		flex: 1;
	}

	.type {
		max-width: 40%;
		font-size: 0.8125rem;
	}
</style>
