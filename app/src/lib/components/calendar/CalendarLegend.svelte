<script lang="ts">
	import { layerColors } from "#lib/calendar/colors.ts";
	import type { CalendarLayer } from "#lib/calendar/layers/layer.ts";

	type Props = {
		// The visible layers, so the legend always matches the dots
		layers: CalendarLayer[];
	};

	const { layers }: Props = $props();
</script>

<ul
	class="legend"
	aria-label="Fargeforklaring"
>
	{#each layers as layer (layer.id)}
		<li class="legend-item">
			<span
				class="dot"
				style:--dot-color={layerColors[layer.id]}
				aria-hidden="true"
			></span>
			{layer.label}
		</li>
	{/each}
</ul>

<style>
	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 1rem;
		margin: 0;
		padding: 0;
		list-style: none;
		font-size: 0.875rem;
		color: var(--ds-color-text-subtle);
	}

	.legend-item {
		display: flex;
		align-items: center;
		gap: 0.375rem;
	}

	/* Same size and colour source as the dots in MonthGrid */
	.dot {
		width: 0.5rem;
		height: 0.5rem;
		border-radius: 50%;
		background: var(--dot-color);
	}
</style>
