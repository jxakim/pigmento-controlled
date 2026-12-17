<script lang="ts">
	import { tick } from "svelte";
	import type { Attachment } from "svelte/attachments";
	import { type AppointmentTypeId, appointmentTypes } from "#lib/calendar/appointmentTypes.ts";
	import { getItemColor } from "#lib/calendar/colors.ts";
	import { formatIsoDate, getWeekdayName, isSameDay } from "#lib/calendar/logic/dates.ts";
	import {
		type CalendarItem,
		describeDayStatus,
		describeItems,
		formatTimeRange,
		getAppointmentsOnDay,
	} from "#lib/calendar/logic/items.ts";
	import { formatCompact, formatDay, formatDayLabel, formatTitle } from "#lib/calendar/logic/period.ts";
	import DayButton from "#lib/components/calendar/DayButton.svelte";

	type Props = {
		days: Date[];
		itemsByDay: Map<string, CalendarItem[]>;
		selected: Date;
		onselect: (date: Date) => void;
	};

	const { days, itemsByDay, selected, onselect }: Props = $props();

	const daysWithAppointments = $derived(
		days.map((day) => ({
			day,
			appointments: getAppointmentsOnDay(itemsByDay, day),
		})),
	);

	// Without a client the label already is the type, so it isn't repeated
	function getTypeLabel(item: CalendarItem): string | undefined {
		const type = appointmentTypes[item.kind as AppointmentTypeId]?.label;
		return type === item.label ? undefined : type;
	}

	const scrollToSelectedDay: Attachment<HTMLElement> = (dayList) => {
		const selectedDate = formatIsoDate(selected);

		tick().then(() => {
			const selectedDay = dayList.querySelector(`[data-date="${selectedDate}"]`);
			if (!selectedDay) return;

			const distanceFromListTop = selectedDay.getBoundingClientRect().top - dayList.getBoundingClientRect().top;
			dayList.scrollTo({ top: dayList.scrollTop + distanceFromListTop });
		});
	};
</script>

<div
	class="week-list"
	data-color="neutral"
>
	<p
		class="ds-paragraph pg-subtle"
		data-size="sm"
	>
		{formatTitle({ level: "week", date: days[0] })}
	</p>

	<div class="strip">
		{#each daysWithAppointments as { day, appointments } (formatIsoDate(day))}
			<DayButton
				{day}
				{appointments}
				class="strip-day"
				label={formatDayLabel(day, isSameDay(selected, day), describeItems(appointments))}
				pressed={isSameDay(selected, day)}
				onclick={() => onselect(day)}
			>
				{#snippet aboveNumber()}
					<span class="weekday-letter pg-subtle">{getWeekdayName(day).charAt(0)}</span>
				{/snippet}
			</DayButton>
		{/each}
	</div>

	<hr
		class="ds-divider"
		aria-hidden="true"
	>

	<!-- biome-ignore-start lint/a11y/noNoninteractiveTabindex: a scroll area without focusable content must be focusable to scroll by keyboard -->
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<section
		class="days"
		aria-label="Avtaler denne uka"
		tabindex="0"
		{@attach scrollToSelectedDay}
	>
		<!-- biome-ignore-end lint/a11y/noNoninteractiveTabindex: see biome-ignore-start -->
		<ol class="ds-list--unstyled">
			{#each daysWithAppointments as { day, appointments } (formatIsoDate(day))}
				<li
					class="day"
					data-date={formatIsoDate(day)}
				>
					<div class="day-header">
						<h2 class="day-title pg-overline pg-subtle">
							<span aria-hidden="true">{formatCompact({ level: "day", date: day })}</span>
							<span class="ds-sr-only">{formatDay(day)}</span>
						</h2>
						<span class="status pg-subtle pg-truncate">{describeDayStatus(appointments)}</span>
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
	</section>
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

	.strip :global(.strip-day) {
		--dsc-button-padding: 0.25rem 0;
	}

	.weekday-letter {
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
		touch-action: pan-y;
		padding-inline-end: 0.75rem;
		scrollbar-gutter: stable;
	}

	@media (prefers-reduced-motion: no-preference) {
		.days {
			scroll-behavior: smooth;
		}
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
