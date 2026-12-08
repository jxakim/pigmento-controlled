<script lang="ts">
	import {
		formatBadgeCount,
		getNavigationItems,
		handleNavigationClick,
		isCurrentPage,
	} from "#lib/navigation.svelte.ts";

	const navigationItems = $derived(getNavigationItems());
</script>

<aside class="sidebar">
	<div class="logo-container">
		<img
			src="/logo.png"
			alt=""
			width="52"
			height="52"
		>
		<span class="heading-font">Pigmento</span>
	</div>

	<nav
		class="sidebar-menu"
		aria-label="Hovedmeny"
	>
		<ul class="sidebar-links ds-list--unstyled">
			{#each navigationItems as item (item.href)}
				<li>
					<a
						class="sidebar-link"
						href={item.href}
						onclick={() => handleNavigationClick(item)}
						data-color="accent"
						aria-current={isCurrentPage(item.href) ? "page" : undefined}
					>
						<span
							class="material-symbols-outlined"
							aria-hidden="true"
							>{item.icon}</span
						>
						{item.label}
						{#if item.badgeCount}
							<span
								class="ds-badge"
								data-count={formatBadgeCount(item.badgeCount)}
							>
								<span class="ds-sr-only">{item.badgeCount} nye</span>
							</span>
						{/if}
					</a>
				</li>
			{/each}
		</ul>
	</nav>

	<div class="user">
		<hr
			aria-hidden="true"
			class="ds-divider"
		>
		<span
			class="ds-paragraph"
			data-size="sm"
			><strong>Pigmento studio</strong></span
		>
		<span
			class="ds-paragraph"
			data-size="xs"
			>Innlogget som eier</span
		>
	</div>
</aside>

<style>
	.logo-container {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding: 0 0.5rem;
	}

	.logo-container > img {
		border-radius: 0.75rem;
		object-fit: cover;
	}

	.heading-font {
		font-family: var(--pg-font-heading);
		font-size: 1.5rem;
		font-weight: 700;
		letter-spacing: -0.01em;
	}

	.sidebar-links {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}

	.sidebar-link {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		min-height: 2.75rem;
		padding: 0.7rem 0.75rem;
		border-radius: var(--ds-border-radius-lg);
		color: var(--ds-color-neutral-base-contrast-subtle);
		font-size: 0.9375rem;
		font-weight: 500;
		text-decoration: none;
	}

	.sidebar-link[aria-current="page"] {
		box-shadow: inset 0.2rem 0 0 var(--ds-color-surface-active);
	}

	.user {
		display: flex;
		flex-direction: column;
		gap: 0.125rem;
		margin-top: auto;
	}

	.ds-divider {
		border-color: var(--ds-color-neutral-base-active);
	}

	@media (hover: hover) and (pointer: fine) and (width >= 57.5rem) {
		.sidebar-link:hover {
			background: var(--ds-color-neutral-base-hover);
			color: var(--ds-color-neutral-base-contrast-default);
		}
	}

	/* Only desktop features */
	@media (width >= 57.5rem) {
		.sidebar-link[aria-current="page"] {
			background: var(--ds-color-neutral-base-hover);
			color: var(--ds-color-neutral-base-contrast-default);
		}

		.sidebar {
			view-transition-name: sidebar;
			display: flex;
			flex-direction: column;
			flex: 0 0 20rem;
			gap: 2rem;
			padding: 1.75rem 1rem;
			background: var(--pg-sidebar);
			color: var(--ds-color-neutral-base-contrast-default);
		}
	}

	/* On mobile, the sidebar is moved to the bottom */
	@media (width < 57.5rem) {
		.logo-container,
		.user {
			display: none;
		}

		.sidebar-menu {
			position: fixed;
			right: 0;
			bottom: 0;
			left: 0;
			z-index: 30;
			view-transition-name: bottom-navigation;
			display: block;
			padding-bottom: env(safe-area-inset-bottom);
			background: var(--pg-sidebar);
		}

		.sidebar-links {
			display: grid;
			grid-auto-flow: column;
			grid-auto-columns: minmax(0, 1fr);
		}

		.sidebar-link {
			flex-direction: column;
			justify-content: center;
			gap: 0.2rem;
			height: var(--pg-bottom-bar-height);
			font-size: 0.6rem;
			border-radius: 0;
		}

		.sidebar-link[aria-current="page"] {
			box-shadow: inset 0 0.2rem 0 var(--ds-color-surface-active);
			color: var(--ds-color-neutral-base-contrast-default);
		}
	}
</style>
