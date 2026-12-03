<script lang="ts">
	import "../app.css";
	import "@digdir/designsystemet-web";
	import "@digdir/designsystemet-css";
	import "../../designsystemet/themes/pigmento.css";

	import favicon from "#lib/assets/favicon.png";
	import Sidebar from "#lib/components/layout/Sidebar.svelte";
	import { onNavigate } from "$app/navigation";
	import type { LayoutProps } from "./$types";

	let { children }: LayoutProps = $props();

	onNavigate((navigation) => {
		const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		// Same page, new search params (e.g. the calendar's ‹ › and view buttons): change instantly
		const samePage = navigation.from?.url.pathname === navigation.to?.url.pathname;

		if (!document.startViewTransition || prefersReducedMotion || samePage) {
			return;
		}

		return new Promise((resolve) => {
			document.startViewTransition(async () => {
				resolve();
				await navigation.complete;
			});
		});
	});
</script>

<svelte:head>
	<link
		rel="icon"
		href={favicon}
	>
	<title>Pigmento</title>
</svelte:head>

<div class="layout">
	<Sidebar />

	<main class="content">
		{@render children()}
	</main>
</div>

<style>
	.layout {
		display: flex;
		min-height: 100dvh;
	}

	.content {
		flex: 1;
		min-width: 0;
	}

	@media (width < 57.5rem) {
		.layout {
			display: block;
		}
		.content {
			padding-bottom: var(--pg-bottom-bar-space);
		}
	}
</style>
