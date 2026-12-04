<script lang="ts">
	import { layerColors } from "#lib/calendar/colors.ts";
	import type { CalendarLayer } from "#lib/calendar/layers/layer.ts";

	type Props = {
		layers: CalendarLayer[];
	};

	const { layers }: Props = $props();
</script>

<ul
	class="legend ds-list--unstyled pg-subtle"
	aria-label="Fargeforklaring"
>
	{#each layers as layer (layer.id)}
		<li class="legend-item">
			<span
				class="pg-dot"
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
		font-size: 0.875rem;
	}

	.legend-item {
		display: flex;
		align-items: center;
		gap: 0.375rem;
	}
</style>
