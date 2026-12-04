<script lang="ts">
	import { getItemColor } from "#lib/calendar/colors.ts";
	import { type CalendarItem, formatTimeRange } from "#lib/calendar/logic/items.ts";
	import { formatTitle } from "#lib/calendar/logic/period.ts";

	type Props = {
		date: Date;
		items: CalendarItem[];
		onopen: () => void;
	};

	const { date, items, onopen }: Props = $props();

	const maxShown = 2;

	const entries = $derived(items.filter((item) => item.layer === "appointments"));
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

	{#each entries as entry, index (entry.id)}
		<span
			class="entry"
			class:extra={index >= maxShown}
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

	{#if hidden > 0}
		<span class="hidden-count pg-truncate pg-subtle">og {hidden} fler</span>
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

	@media (height < 45rem) {
		.day-panel {
			--dsc-card-padding: 0.75rem 1rem;
			height: 9rem;
			gap: 0.125rem;
		}
	}

	/* Mobile has room for two entries in the fixed height, desktop shows all of them */
	@media (width < 57.5rem) {
		.extra {
			display: none;
		}
	}

	@media (width >= 57.5rem) {
		.day-panel {
			align-self: start;
			height: auto;
			min-height: 14rem;
			max-height: 100%;
			overflow: auto;
		}

		.hidden-count {
			display: none;
		}
	}
</style>
