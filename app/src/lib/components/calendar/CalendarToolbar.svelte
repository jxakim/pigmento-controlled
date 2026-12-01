<script lang="ts">
import { today } from "#lib/calendar/logic/dates.ts";
import { formatCompact, formatTitle, type Level, levels, move, type Period } from "#lib/calendar/logic/period.ts";

type Props = {
	period: Period;
	onnavigate: (next: Period) => void;
};

let { period, onnavigate }: Props = $props();

const levelNames: Record<Level, string> = { year: "År", month: "Måned", week: "Uke", day: "Dag" };
const unit = $derived(levelNames[period.level].toLowerCase());
</script>

<header class="toolbar">
	<div class="top">
		<h1 class="title ds-heading" data-size="md" aria-live="polite">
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

	<div class="views" role="group" aria-label="Visning">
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
	</div>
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
		margin: 0;
	}

	.long {
		display: none;
	}

	.views {
		display: flex;
	}

	.views button {
		flex: 1;
	}

	/* Desktop: one row, long title */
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