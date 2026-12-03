<script lang="ts">
	import { today, isSameDay } from "#lib/calendar/logic/dates.ts";
	import { formatCompact, formatTitle, type Level, levels, move, type Period } from "#lib/calendar/logic/period.ts";

	type Props = {
		period: Period;
		backLevel?: Level;
		onnavigate: (next: Period) => void;
		onback: () => void;
	};

	let { period, backLevel, onnavigate, onback }: Props = $props();

	const levelNames: Record<Level, string> = { year: "År", month: "Måned", week: "Uke", day: "Dag" };
	const unit = $derived(levelNames[period.level].toLowerCase());

	const isToday = $derived(isSameDay(period.date, today()));

	function showToday() {
		if (isToday) return;
		onnavigate({ level: period.level, date: today() });
	}
</script>

<header class="toolbar">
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

		<h1
			class="toolbar-title ds-heading"
			data-size="sm"
			aria-live="polite"
		>
			<span class="toolbar-title-long">{formatTitle(period)}</span>
			<span class="toolbar-title-compact">{formatCompact(period)}</span>
		</h1>

		<div
			class="toolbar-steps"
			data-size="sm"
		>
			<button
				type="button"
				class="ds-button"
				data-variant="tertiary"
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
				class="ds-button"
				data-variant="tertiary"
				aria-disabled={isToday}
				onclick={() => onnavigate({ level: period.level, date: today() })}
			>
				I dag
			</button>

			<button
				type="button"
				class="ds-button"
				data-variant="tertiary"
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
	</div>

	<fieldset class="toolbar-views" data-color="brand1">
		<legend class="visually-hidden">Visning</legend>

		{#each levels as level}
			<button
				type="button"
				class="ds-button"
				data-variant={level === period.level ? "primary" : "tertiary"}
				aria-pressed={level === period.level}
				onclick={() => onnavigate({ level, date: period.date })}
			>
				{levelNames[level]}
			</button>
		{/each}
	</fieldset>
</header>

<style>
	/* Mobile first: two rows, compact title */
	.toolbar {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.toolbar .material-symbols-outlined {
		font-size: 1.25rem;
		font-variation-settings: "wght" 300;
	}

	.toolbar-top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.4rem;
	}

	.toolbar-steps {
		display: flex;
		align-items: center;
	}

	.toolbar-title {
		flex: 1;
		min-width: 0;
		margin: 0;
		overflow: hidden;
		white-space: nowrap;
		text-align: left;
		text-overflow: ellipsis;
	}

	.toolbar-title-long {
		display: none;
	}

	.toolbar-views {
		display: flex;
		min-inline-size: 0;
		margin: 0;
		padding: 0;
		border: 0;
	}

	.toolbar-views button {
		flex: 1;
	}

	.toolbar-views button[aria-pressed="false"] {
		--dsc-button-color: var(--ds-color-neutral-text-default);
	}

	.visually-hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	@media (width >= 57.5rem) {
		.toolbar {
			flex-direction: row;
			align-items: center;
			justify-content: space-between;
		}

		.toolbar-top {
			justify-content: flex-start;
			gap: 1.5rem;
		}

		.back {
			display: none;
		}

		.toolbar-title {
			flex: none;
			text-align: start;
		}

		.toolbar-title-long {
			display: inline;
		}

		.toolbar-title-compact {
			display: none;
		}

		.toolbar-views button {
			flex: none;
		}
	}
</style>
