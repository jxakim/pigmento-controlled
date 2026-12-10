<script lang="ts">
	import { getItemColor } from "#lib/calendar/colors.ts";
	import { type CalendarItem, formatTimeRange } from "#lib/calendar/logic/items.ts";
	import { formatTitle } from "#lib/calendar/logic/period.ts";

	type Props = {
		date: Date;
		items: CalendarItem[];
		/** In the page's side column (wide desktop), instead of a low fixed-height card */
		wide?: boolean;
		onopen: () => void;
	};

	const { date, items, wide = false, onopen }: Props = $props();

	// How many entries fit without scrolling: in the low fixed-height card (mobile and small desktop),
	// and in the right column on wide desktop. The rest are summed up as "og N fler"
	const maxShown = 2;
	const maxShownWide = 8;

	const entries = $derived(items.filter((item) => item.layer === "appointments"));
</script>

<!-- Only <span>s inside: a button may not contain block elements like <div> or <ul> -->
<button
	type="button"
	class="ds-card day-panel"
	class:wide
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

	{#each entries as entry, index (entry.id)}
		<span
			class="entry"
			class:extra={index >= maxShown}
			class:extra-wide={index >= maxShownWide}
		>
			<span
				class="pg-dot"
				style:--dot-color={getItemColor(entry).background}
				aria-hidden="true"
			></span>
			<span class="time">{formatTimeRange(entry)}</span>
			<span class="pg-truncate">{entry.label}</span>
		</span>
	{:else}
		<span class="pg-truncate pg-subtle">Ingen avtaler</span>
	{/each}

	{#if entries.length > maxShown}
		<span class="hidden-count pg-truncate pg-subtle">og {entries.length - maxShown} fler</span>
	{/if}
	{#if entries.length > maxShownWide}
		<span class="hidden-count-wide pg-truncate pg-subtle">og {entries.length - maxShownWide} fler</span>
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
		box-shadow: var(--ds-shadow-xs);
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

	@media (height < 45rem) {
		.day-panel {
			--dsc-card-padding: 0.75rem 1rem;
			height: 9rem;
			gap: 0.125rem;
		}
	}

	/* Never scrolls: what doesn't fit is left out and counted in "og N fler" */
	.day-panel {
		overflow: hidden;
	}

	.day-panel:not(.wide) .extra,
	.day-panel:not(.wide) .hidden-count-wide {
		display: none;
	}

	@media (width >= 57.5rem) {
		.day-panel {
			--dsc-card-background: var(--pg-panel-background);
			--dsc-card-border-color: var(--pg-panel-border);
			height: auto;
		}
	}

	.wide {
		align-self: start;
		min-height: 14rem;
		max-height: 100%;
	}

	.wide .extra-wide,
	.wide .hidden-count {
		display: none;
	}
</style>
