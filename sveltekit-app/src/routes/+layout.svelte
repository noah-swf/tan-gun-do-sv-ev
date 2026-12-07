<script lang="ts">
	import { isPreviewing } from '@sanity/visual-editing/svelte';
	import { injectAnalytics } from '@vercel/analytics/sveltekit'
	import { dev } from '$app/environment';
	import { page } from '$app/stores';
	import "../app.css";
	import poppins400 from '$lib/assets/fonts/poppins-latin-400.woff2';
	import poppins600 from '$lib/assets/fonts/poppins-latin-600.woff2';

	import Navbar from '../components/Navbar.svelte';
	import Footer from '../components/Footer.svelte';
	import SEO from '../components/SEO.svelte';

	interface Props {
		children?: import('svelte').Snippet;
	}

	let { children }: Props = $props();
	injectAnalytics({ mode: dev ? 'development' : 'production' });

	// Only needed in Sanity preview; dynamic import keeps them out of the bundle for regular visitors.
	const loadPreviewTools = () =>
		Promise.all([
			import('@sanity/visual-editing/svelte').then((m) => m.VisualEditing),
			import('../components/LiveMode.svelte').then((m) => m.default)
		]);
</script>

<svelte:head>
	<link rel="preload" href={poppins400} as="font" type="font/woff2" crossorigin="anonymous" />
	<link rel="preload" href={poppins600} as="font" type="font/woff2" crossorigin="anonymous" />
</svelte:head>

<SEO />

{#if $isPreviewing}
	<a href={`/preview/disable?redirect=${$page.url.pathname}`} class="preview-toggle">
		<span>Preview Enabled</span>
		<span>Disable Preview</span>
	</a>
{/if}

<div class="min-h-dvh flex flex-col font-poppins">

  <header class="header fixed top-0 z-50 w-full">
		<Navbar/>
	</header>

	<div class="h-24"></div>

	<main class="flex-grow">
		{@render children?.()}
	</main>

	<footer class="footer mt-auto">
		<Footer/>
	</footer>

</div>

{#if $isPreviewing}
	{#await loadPreviewTools() then [VisualEditing, LiveMode]}
		<VisualEditing />
		<LiveMode />
	{/await}
{/if}
