<script lang="ts">
	import { getItemColor } from "#lib/calendar/colors.ts";
	import { formatIsoDate, getIsoWeekNumber, getMonthGridDays, isSameDay, today } from "#lib/calendar/logic/dates.ts";
	import { type CalendarItem, formatTimeStart } from "#lib/calendar/logic/items.ts";
	import { formatTitle } from "#lib/calendar/logic/period.ts";

	type Props = {
		date: Date;
		itemsByDay: Map<string, CalendarItem[]>;
		/** Desktop: the appointments as pills in the cells. Otherwise dots, and the day card lists them */
		showPills?: boolean;
		onselect: (date: Date) => void;
	};

	const { date, itemsByDay, showPills = false, onselect }: Props = $props();

	const weekdays = ["Man", "Tir", "Ons", "Tor", "Fre", "Lør", "Søn"];
	const days = $derived(getMonthGridDays(date.getFullYear(), date.getMonth()));
	const now = today();
	const maxPills = 2;

	function getDotColors(appointments: CalendarItem[]): string[] {
		return [...new Set(appointments.map((item) => getItemColor(item).background))];
	}

	// The aria-label replaces the button's content, so the pill texts have to be in it too
	function describeDay(day: Date, items: CalendarItem[]): string {
		const title = formatTitle({ level: "day", date: day });
		const count = `${items.length} ${items.length === 1 ? "oppføring" : "oppføringer"}`;
		const names = items.map((item) => item.label).join(", ");
		const hint = isSameDay(day, date) ? ". Trykk igjen for å åpne dagen" : "";

		return items.length === 0 ? `${title}${hint}` : `${title}, ${count}: ${names}${hint}`;
	}
</script>

<div
	class="grid-month pg-panel"
	class:with-pills={showPills}
	data-color="neutral"
	style:--weeks={days.length / 7}
>
	<!-- The corner above the week numbers -->
	<span
		class="corner"
		aria-hidden="true"
	></span>
	{#each weekdays as weekday}
		<span
			class="weekday pg-subtle"
			aria-hidden="true"
		>
			{weekday}
		</span>
	{/each}

	{#each days as day, index (index)}
		{@const items = itemsByDay.get(formatIsoDate(day)) ?? []}
		{@const appointments = items.filter((item) => item.layer === "appointments")}
		{#if index % 7 === 0}
			<span
				class="week pg-subtle"
				aria-hidden="true"
			>
				{getIsoWeekNumber(day)}
			</span>
		{/if}
		<button
			type="button"
			class="ds-button day"
			class:outside={day.getMonth() !== date.getMonth()}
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
				class="open-hint material-symbols-outlined pg-subtle"
				aria-hidden="true"
			>
				chevron_right
			</span>
			<span
				class="dots"
				aria-hidden="true"
			>
				{#each getDotColors(appointments) as color (color)}
					<span
						class="pg-dot"
						style:--dot-color={color}
					></span>
				{/each}
			</span>
			<span
				class="pills"
				data-size="sm"
				aria-hidden="true"
			>
				{#each appointments.slice(0, maxPills) as item (item.id)}
					{@const color = getItemColor(item)}
					<span
						class="ds-tag pill pg-truncate"
						style:--dsc-tag-background={color.background}
						style:--dsc-tag-color={color.text}
					>
						{formatTimeStart(item)}
						{item.label}
					</span>
				{/each}
				{#if appointments.length > maxPills}
					<span class="ds-tag more">+{appointments.length - maxPills} fler</span>
				{/if}
			</span>
		</button>
	{/each}
</div>

<style>
	.grid-month {
		display: grid;
		grid-template-columns: auto repeat(7, minmax(0, 1fr));
		grid-template-rows: auto repeat(var(--weeks), minmax(2rem, 1fr));
		gap: 0.25rem;
		height: 100%;
	}

	.weekday {
		text-align: center;
		font-size: 0.875rem;
	}

	/* Same padding and line height as the day number next to it, so the two line up */
	.week {
		padding-block-start: 0.375rem;
		font-size: 0.75rem;
		line-height: 1.5rem;
		font-variant-numeric: tabular-nums;
		text-align: end;
	}

	.day {
		--dsc-button-size: auto;
		--dsc-button-padding: 0.375rem 0;
		--dsc-button-color: var(--ds-color-neutral-text-default);
		--dsc-button-background--hover: var(--ds-color-surface-tinted);
		--dsc-button-background--active: transparent;
		flex-direction: column;
		justify-content: flex-start;
		gap: 0.125rem;
		width: auto;
		height: auto;
	}

	.day-number {
		display: grid;
		flex: none;
		place-items: center;
		width: 1.9rem;
		height: 1.9rem;
		border-radius: 50%;
		font-size: 0.875rem;
		line-height: 1;
		font-variant-numeric: tabular-nums;
	}

	.outside {
		--dsc-button-color: var(--ds-color-neutral-text-subtle);
	}

	.day[aria-current="date"] .day-number {
		background: var(--ds-color-neutral-base-default);
		color: var(--ds-color-neutral-base-contrast-default);
	}

	@media (width < 57.5rem) {
		.day[aria-pressed="true"] .day-number {
			border: 2px solid var(--ds-color-neutral-border-default);
		}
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

		.week {
			padding-block-start: 0.125rem;
		}
	}

	.pills,
	.open-hint {
		display: none;
	}

	/* A second click on the selected day opens it: the only visible hint of that for mouse users */
	@media (hover: hover) and (pointer: fine) and (width >= 57.5rem) {
		.day[aria-pressed="true"]:hover .open-hint {
			display: block;
			position: absolute;
			top: 0.625rem;
			right: 0.5rem;
			font-size: 1.25rem;
		}
	}

	@media (width >= 57.5rem) {
		/* The lines are the grid's own colour showing through the 1px gaps. The cells take the page's
		   colour, so the grid looks like lines drawn straight on the page */
		.grid-month {
			gap: 1px;
			background: var(--pg-panel-border);
			overflow: clip;
			box-shadow: none;
		}

		.weekday {
			padding: 0.75rem 1rem;
			text-align: start;
			background: var(--pg-page-tinted);
		}

		.corner,
		.week {
			background: var(--pg-page-tinted);
		}

		.week {
			padding: 0.5rem 0.625rem;
		}

		.day {
			--dsc-button-padding: 0.5rem;
			--dsc-button-border-radius: 0;
			--dsc-button-background: var(--pg-page-tinted);
			--dsc-button-background--active: var(--dsc-button-background--hover);
			position: relative;
			align-items: stretch;
			gap: 0.5rem;
			overflow: hidden;
		}

		.outside {
			--dsc-button-background: var(--ds-color-neutral-background-tinted);
		}

		.day[aria-pressed="true"] {
			--dsc-button-border-color: var(--ds-color-base-default);
		}

		.day-number {
			align-self: flex-start;
		}

		.dots {
			display: none;
		}

		.pills {
			display: flex;
			flex: 1;
			flex-direction: column;
			flex-wrap: wrap;
			align-content: flex-start;
			gap: 0.3rem;
			min-height: 0;
			overflow: hidden;
		}

		.pill {
			--dsc-tag-border-radius: var(--ds-border-radius-lg);
			--dsc-tag-min-height: 0;
			display: block;
			text-align: start;
			box-shadow: var(--ds-shadow-xs);
			width: 100%;
		}

		.more {
			--dsc-tag-background: transparent;
			--dsc-tag-color: var(--ds-color-text-subtle);
			width: 100%;
		}

		/* Narrow desktop: the cells are too small for pills, so dots as on mobile, under the day number.
		   The day card under the grid lists the selected day's appointments */
		.grid-month:not(.with-pills) .pills {
			display: none;
		}

		.grid-month:not(.with-pills) .dots {
			display: flex;
			justify-content: center;
			align-self: flex-start;
			width: 1.9rem;
		}
	}
</style>
