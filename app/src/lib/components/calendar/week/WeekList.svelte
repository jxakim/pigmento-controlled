<script lang="ts">
	import { getItemColor } from "#lib/calendar/colors.ts";
	import { formatIsoDate, isSameDay, today, weekdayNames } from "#lib/calendar/logic/dates.ts";
	import { type CalendarItem, formatTimeRange } from "#lib/calendar/logic/items.ts";
	import { formatCompact, formatTitle } from "#lib/calendar/logic/period.ts";
	import { shareLines } from "#lib/calendar/logic/weekList.ts";

	type Props = {
		days: Date[];
		itemsByDay: Map<string, CalendarItem[]>;
		/** The day picked in the week: pressing it again opens it */
		selected: Date;
		onselect: (date: Date) => void;
	};

	const { days, itemsByDay, selected, onselect }: Props = $props();

	const now = today();
	const lineRem = 1.5;
	let listHeight = $state(0);

	const rows = $derived(
		days.map((day) => {
			const items = itemsByDay.get(formatIsoDate(day)) ?? [];
			return {
				day,
				available: items.some((item) => item.layer === "workHours"),
				appointments: items.filter((item) => item.layer === "appointments"),
			};
		}),
	);

	// No scrolling: every line in the list is the same height, so the room is counted in lines. One per
	// day for its header, the rest shared among the appointments
	const lines = $derived.by(() => {
		const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
		const budget = Math.floor(listHeight / (lineRem * rem)) - days.length;
		return shareLines(
			rows.map((row) => row.appointments.length),
			budget,
		);
	});

	function countAppointments(count: number): string {
		return `${count} ${count === 1 ? "avtale" : "avtaler"}`;
	}

	// The count goes in the header when the day got no lines at all
	function describeDay(available: boolean, count: number, lineCount: number): string {
		const parts = [];
		if (!available) parts.push("Ikke tilgjengelig");
		else if (count === 0) parts.push("Ingen avtaler");
		if (count > 0 && lineCount === 0) parts.push(countAppointments(count));
		return parts.join(" · ");
	}
</script>

<div
	class="week-list"
	data-color="neutral"
>
	<div class="strip">
		{#each days as day, index (formatIsoDate(day))}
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
			</button>
		{/each}
	</div>

	<ol
		class="days ds-list--unstyled"
		style:--line="{lineRem}rem"
		bind:clientHeight={listHeight}
	>
		{#each rows as { day, available, appointments }, index (formatIsoDate(day))}
			{@const lineCount = lines[index]}
			{@const shown = lineCount < appointments.length ? Math.max(lineCount - 1, 0) : appointments.length}
			<li class="day">
				<div class="day-header">
					<span class="day-title">{formatCompact({ level: "day", date: day })}</span>
					<span class="status pg-subtle pg-truncate">
						{describeDay(available, appointments.length, lineCount)}
					</span>
				</div>

				{#if lineCount > 0}
					<ul class="ds-list--unstyled">
						{#each appointments.slice(0, shown) as item (item.id)}
							{@const color = getItemColor(item)}
							<li class="appointment">
								<span
									class="pill pg-truncate"
									style:background-color={color.background}
									style:color={color.text}
								>
									<strong>{item.label}</strong>
									{formatTimeRange(item)}
								</span>
							</li>
						{/each}
						{#if shown < appointments.length}
							<li class="more pg-subtle">
								{shown === 0 ? countAppointments(appointments.length) : `+${appointments.length - shown} fler`}
							</li>
						{/if}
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

	/* Every line is exactly --line high, and the line between days takes no room, so the lines counted in
	   the script are the lines on screen */
	.days {
		flex: 1;
		min-height: 0;
		overflow: hidden;
	}

	.day + .day {
		box-shadow: inset 0 1px var(--pg-grid-line);
	}

	.day-header {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		height: var(--line);
		font-size: 0.875rem;
	}

	.day-title {
		flex: none;
		font-weight: 500;
	}

	.status {
		font-size: 0.75rem;
	}

	.appointment,
	.more {
		height: var(--line);
		font-size: 0.75rem;
	}

	/* The space above and below leaves a small gap between appointments */
	.appointment {
		padding-block: 2px;
	}

	.pill {
		display: block;
		height: 100%;
		padding-inline: 0.5rem;
		border-radius: var(--ds-border-radius-md);
		line-height: calc(var(--line) - 4px);
	}

	.more {
		padding-inline: 0.5rem;
		line-height: var(--line);
	}
</style>
