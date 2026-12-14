<script lang="ts">
	import type { Snippet } from "svelte";
	import { MediaQuery } from "svelte/reactivity";
	import { isSameDay, today } from "#lib/calendar/logic/dates.ts";
	import {
		formatCompact,
		formatTitle,
		formatWeeks,
		type Level,
		levels,
		move,
		type Period,
	} from "#lib/calendar/logic/period.ts";

	type Props = {
		period: Period;
		backLevel?: Level;
		/** Out: how wide the toolbar needs to be to fit on one row, in px. The page uses it to choose its layout */
		oneRowWidth?: number;
		/** Desktop: everything on one row. Otherwise the switcher gets a row of its own, as on mobile */
		oneRow?: boolean;
		/** Shown under the title, such as the legend */
		belowTitle?: Snippet;
		onnavigate: (next: Period) => void;
		onback: () => void;
	};

	let {
		period,
		backLevel,
		oneRowWidth = $bindable(0),
		oneRow = false,
		belowTitle,
		onnavigate,
		onback,
	}: Props = $props();

	let toolbar: HTMLElement;

	// Lays the toolbar out on one row at its natural width for a moment, reads the width and puts it back
	// in the same frame, so nothing is painted. Measured the same way in both layouts, so the page's
	// choice doesn't flip back and forth when the layout changes
	function measure() {
		toolbar.classList.add("measuring");
		oneRowWidth = Math.ceil(toolbar.getBoundingClientRect().width);
		toolbar.classList.remove("measuring");
	}

	// Again when the title changes (a week title is longer than a month title), and when the toolbar
	// is resized, which also covers the fonts loading
	$effect(() => {
		formatTitle(period);
		measure();

		const observer = new ResizeObserver(measure);
		observer.observe(toolbar);
		return () => observer.disconnect();
	});

	const levelNames: Record<Level, string> = { year: "År", month: "Måned", week: "Uke", day: "Dag" };
	const unit = $derived(levelNames[period.level].toLowerCase());

	const weeks = $derived(formatWeeks(period));

	const isToday = $derived(isSameDay(period.date, today()));

	// Desktop: the arrows get a border like "I dag". A variant is an attribute, so CSS alone can't switch it
	const desktop = new MediaQuery("width >= 57.5rem");
	const arrowVariant = $derived(desktop.current ? "secondary" : "tertiary");
	const arrowColor = $derived(desktop.current ? "neutral" : undefined);

	function showToday() {
		if (isToday) return;
		onnavigate({ level: period.level, date: today() });
	}
</script>

<header
	class="toolbar"
	class:one-row={oneRow}
	data-level={period.level}
	bind:this={toolbar}
>
	<div class="toolbar-top">
		{#if backLevel}
			<button
				type="button"
				class="ds-button back"
				data-variant="tertiary"
				data-size="sm"
				data-icon
				aria-label="Tilbake til {levelNames[backLevel].toLowerCase()}"
				onclick={onback}
			>
				<span
					class="material-symbols-outlined"
					aria-hidden="true"
				>
					arrow_back
				</span>
			</button>
		{/if}

		<div class="toolbar-title-wrapper">
			{#if weeks}
				<p
					class="weeks ds-paragraph pg-subtle"
					data-size="sm"
				>
					{weeks}
				</p>
			{/if}

			<h1
				class="toolbar-title ds-heading pg-truncate"
				data-size="lg"
				aria-live="polite"
			>
				<span class="toolbar-title-long">{formatTitle(period)}</span>
				<span class="toolbar-title-compact">{formatCompact(period)}</span>
			</h1>
			{#if belowTitle}
				<div class="toolbar-below-title">
					{@render belowTitle()}
				</div>
			{/if}
		</div>
	</div>

	<div class="toolbar-actions">
		<div
			class="toolbar-steps"
			data-size="sm"
		>
			<button
				type="button"
				class="ds-button"
				data-variant={arrowVariant}
				data-color={arrowColor}
				data-icon
				aria-label="Forrige {unit}"
				onclick={() => onnavigate(move(period, -1))}
			>
				<span
					class="material-symbols-outlined"
					aria-hidden="true"
				>
					chevron_left
				</span>
			</button>

			<button
				type="button"
				class="ds-button today"
				data-variant="secondary"
				data-color="neutral"
				aria-disabled={isToday}
				onclick={showToday}
			>
				I dag
			</button>

			<button
				type="button"
				class="ds-button"
				data-variant={arrowVariant}
				data-color={arrowColor}
				data-icon
				aria-label="Neste {unit}"
				onclick={() => onnavigate(move(period, 1))}
			>
				<span
					class="material-symbols-outlined"
					aria-hidden="true"
				>
					chevron_right
				</span>
			</button>
		</div>

		<fieldset
			class="toolbar-views"
			data-color="neutral"
		>
			<legend class="ds-sr-only">Visning</legend>

			{#each levels as level}
				<button
					type="button"
					class="ds-button"
					data-size="sm"
					data-variant={level === period.level ? "primary" : "tertiary"}
					aria-pressed={level === period.level}
					onclick={() => onnavigate({ level, date: period.date })}
				>
					{levelNames[level]}
				</button>
			{/each}
		</fieldset>
	</div>
</header>

<style>
	/* Mobile: the arrows stay next to the title, and the switcher gets a row of its own. The actions
	   box is left out of the layout here, so its two parts can go in different places */
	.toolbar {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		grid-template-areas:
			"top steps"
			"views views";
		align-items: end;
		gap: 0.75rem 0.4rem;
	}

	.toolbar .material-symbols-outlined {
		font-size: 1.25rem;
	}

	.toolbar-top {
		display: flex;
		grid-area: top;
		align-items: flex-end;
		gap: 0.4rem;
	}

	.toolbar-steps {
		display: flex;
		grid-area: steps;
		align-items: center;
	}
	.toolbar-title-wrapper {
		display: flex;
		flex: 1;
		flex-direction: column;
		min-width: 0;
	}

	.toolbar-title-long {
		display: none;
	}

	.toolbar-below-title {
		margin-block-start: 0.5rem;
	}

	.toolbar-actions {
		display: contents;
	}

	.toolbar-views {
		display: flex;
		grid-area: views;
		flex: 1;
		min-inline-size: 0;
		margin: 0;
		padding: 0;
		border: 0;
		border-radius: var(--ds-border-radius-lg);
		background: var(--ds-color-neutral-background-tinted);
	}

	.toolbar-views button {
		flex: 1;
	}

	.toolbar-views button[aria-pressed="false"] {
		--dsc-button-color: var(--ds-color-neutral-text-default);
	}

	.toolbar-steps .ds-button {
		--dsc-button-border-color: var(--ds-color-neutral-background-tinted);
		--dsc-button-color: var(--ds-color-neutral-text-default);
	}

	.today[aria-disabled="true"] {
		--dsc-button-color: var(--ds-color-neutral-text-subtle);
		opacity: 1;
	}

	@media (width < 57.5rem) {
		.weeks {
			display: none;
		}

		.toolbar-steps {
			gap: 0.25rem;
		}

		.today {
			order: -1;
			margin-inline-end: 0.25rem;
		}

		.toolbar-title {
			font-size: var(--ds-heading-md-font-size);
		}
	}

	@media (width >= 57.5rem) {
		/* Narrow desktop: the mobile grid, but with more room between the title and the arrows */
		.toolbar {
			column-gap: 1.5rem;
		}

		.toolbar-steps {
			gap: 0.375rem;
		}

		/* "I dag" on the legend's line. Lined up by the text, not the box: the buttons are taller than a
		   line of the legend, so their bottom edges lining up leaves "I dag" higher than the legend */
		.toolbar:not(.one-row) :is(.toolbar-top, .toolbar-steps) {
			align-self: last baseline;
		}

		.back {
			display: none;
		}

		.toolbar-title-long {
			display: inline;
		}

		.toolbar-title-compact {
			display: none;
		}

		.toolbar-views {
			gap: 0.1rem;
		}

		.toolbar-views button {
			--dsc-button-background--hover: var(--ds-color-neutral-surface-hover);
			--dsc-button-background--active: var(--ds-color-neutral-surface-active);
		}

		/* Wide desktop, and while measuring: everything on one row, the arrows next to the switcher at
		   the bottom of the title block */
		.one-row,
		.toolbar:global(.measuring) {
			display: flex;
			flex-wrap: wrap;
			align-items: flex-end;
			justify-content: space-between;
			gap: 0.75rem 1.5rem;
		}

		:is(.one-row, .toolbar:global(.measuring)) .toolbar-actions {
			display: flex;
			align-items: center;
			gap: 0.75rem;
		}

		:is(.one-row, .toolbar:global(.measuring)) :is(.toolbar-title-wrapper, .toolbar-views, .toolbar-views button) {
			flex: none;
		}
		.toolbar-views button[aria-pressed="true"] {
			--dsc-button-background: var(--pg-panel-background);
			--dsc-button-background--hover: var(--pg-panel-background);
			--dsc-button-background--active: var(--pg-panel-background);
			--dsc-button-color: var(--ds-color-neutral-text-default);
		}

		.toolbar-views button[aria-pressed="true"]:not(:focus-visible) {
			box-shadow: var(--ds-shadow-xs);
		}

		.toolbar:global(.measuring) {
			flex-wrap: nowrap;
			width: max-content;
		}

		/* Not counted: the legend shortens its labels to fit, so only the title and actions decide the layout */
		.toolbar:global(.measuring) .toolbar-below-title {
			display: none;
		}
	}
</style>
