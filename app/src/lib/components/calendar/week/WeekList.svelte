<script lang="ts">
	import { type AppointmentTypeId, appointmentTypes } from "#lib/calendar/appointmentTypes.ts";
	import { getItemColor } from "#lib/calendar/colors.ts";
	import { formatIsoDate, isSameDay, weekdayNames } from "#lib/calendar/logic/dates.ts";
	import { type CalendarItem, describeItems, formatTimeRange } from "#lib/calendar/logic/items.ts";
	import { formatCompact, formatDayLabel } from "#lib/calendar/logic/period.ts";
	import { clock } from "#lib/clock.svelte.ts";
	import DayBars from "#lib/components/calendar/DayBars.svelte";

	type Props = {
		days: Date[];
		itemsByDay: Map<string, CalendarItem[]>;
		selected: Date;
		onselect: (date: Date) => void;
	};

	const { days, itemsByDay, selected, onselect }: Props = $props();

	const now = $derived(clock.now);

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
				class="ds-button pg-day-button strip-day"
				data-variant="tertiary"
				aria-label={formatDayLabel(day, isSameDay(selected, day), describeItems(appointments))}
				aria-current={isSameDay(day, now) ? "date" : undefined}
				aria-pressed={isSameDay(selected, day)}
				onclick={() => onselect(day)}
			>
				<span class="letter pg-subtle">{weekdayNames[index].charAt(0)}</span>
				<span class="pg-day-number">{day.getDate()}</span>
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
					<span class="day-title pg-overline pg-subtle">{formatCompact({ level: "day", date: day })}</span>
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

	.strip-day {
		--dsc-button-padding: 0.25rem 0;
	}

	.letter {
		font-size: 0.75rem;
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

	.day-title {
		flex: none;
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
