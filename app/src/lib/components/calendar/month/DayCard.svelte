<script lang="ts">
	import { layerColors } from "#lib/calendar/colors.ts";
	import { type CalendarItem, formatTimeRange } from "#lib/calendar/logic/items.ts";
	import { formatTitle } from "#lib/calendar/logic/period.ts";

	type Props = {
		date: Date;
		items: CalendarItem[];
		onopen: () => void;
	};

	const { date, items, onopen }: Props = $props();

	const maxShown = 2;

	// Worked hours win over planned ones, since they are what actually happened
	const shift = $derived(
		items.find((item) => item.layer === "workHours" && item.kind === "worked") ??
			items.find((item) => item.layer === "workHours"),
	);
	const entries = $derived(items.filter((item) => item.layer !== "workHours"));
	const hidden = $derived(entries.length - maxShown);
</script>

<!-- Only <span>s inside: a button may not contain block elements like <div> or <ul> -->
<button
	type="button"
	class="ds-card day-panel"
	onclick={onopen}
>
	<span class="day-panel-title">
		{formatTitle({ level: "day", date })}
		<span
			class="material-symbols-outlined"
			aria-hidden="true"
		>
			chevron_right
		</span>
	</span>

	<span class="pg-truncate pg-subtle">
		{shift ? `${shift.label} ${formatTimeRange(shift)}` : "Ingen arbeidstid"}
	</span>

	{#each entries.slice(0, maxShown) as entry (entry.id)}
		<span class="entry">
			<span
				class="pg-dot"
				style:--dot-color={layerColors[entry.layer]}
				aria-hidden="true"
			></span>
			<span class="time">{formatTimeRange(entry)}</span>
			<span class="label pg-truncate">{entry.label}</span>
		</span>
	{:else}
		<span class="pg-truncate pg-subtle">Ingen oppføringer</span>
	{/each}

	{#if hidden > 0}
		<span class="pg-truncate pg-subtle">og {hidden} fler</span>
	{/if}
</button>

<style>
	.day-panel {
		--dsc-card-padding: 1rem;
		/* ds-card puts space above every child; the gap below handles that instead */
		--dsc-card-content-margin-block: 0;
		display: flex;
		flex: none;
		flex-direction: column;
		gap: 0.375rem;
		/* Fixed height, so the grid above never jumps when another day is selected */
		height: 11rem;
	}

	.day-panel-title {
		display: flex;
		align-items: center;
		justify-content: space-between;
		font-weight: bold;
	}

	.entry {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}

	.time {
		flex: none;
		font-variant-numeric: tabular-nums;
	}

	/* Lets the name shrink in the flex row, so pg-truncate can cut it off */
	.label {
		min-width: 0;
	}

	@media (height < 45rem) {
		.day-panel {
			--dsc-card-padding: 0.75rem 1rem;
			height: 9rem;
			gap: 0.125rem;
		}
	}
</style>
