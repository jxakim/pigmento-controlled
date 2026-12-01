<script lang="ts">
	import { today } from "#lib/calendar/logic/dates.ts";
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
</script>

<header class="toolbar">
	<div class="top">
		{#if backLevel}
			<button
				type="button"
				class="ds-button back"
				data-variant="tertiary"
				aria-label="Tilbake til {levelNames[backLevel].toLowerCase()}"
				onclick={onback}
			>
				‹ {levelNames[backLevel]}
			</button>
		{/if}

		<h1
			class="title ds-heading"
			data-size="md"
			aria-live="polite"
		>
			<span class="long">{formatTitle(period)}</span>
			<span class="compact">{formatCompact(period)}</span>
		</h1>

		<div class="steps">
			<button
				type="button"
				class="ds-button"
				data-variant="tertiary"
				aria-label="Forrige {unit}"
				onclick={() => onnavigate(move(period, -1))}
			>
				‹
			</button>

			<button
				type="button"
				class="ds-button"
				data-variant="secondary"
				onclick={() => onnavigate({ level: period.level, date: today() })}
			>
				I dag
			</button>

			<button
				type="button"
				class="ds-button"
				data-variant="tertiary"
				aria-label="Neste {unit}"
				onclick={() => onnavigate(move(period, 1))}
			>
				›
			</button>
		</div>
	</div>

	<fieldset class="views">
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

	.top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
	}

	.title {
		flex: 1;
		margin: 0;
		text-align: center;
	}

	.long {
		display: none;
	}

	.views {
		display: flex;
		min-inline-size: 0;
		margin: 0;
		padding: 0;
		border: 0;
	}

	.visually-hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	.views button {
		flex: 1;
	}

	@media (width >= 57.5rem) {
		.toolbar {
			flex-direction: row;
			align-items: center;
			justify-content: space-between;
		}

		.top {
			justify-content: flex-start;
			gap: 1.5rem;
		}

		.back {
			display: none;
		}

		.title {
			flex: none;
			text-align: start;
		}

		.long {
			display: inline;
		}

		.compact {
			display: none;
		}

		.views button {
			flex: none;
		}
	}
</style>
