import adapter from '@sveltejs/adapter-vercel';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte'

/** @type {import('@sveltejs/kit').Config} */
const config = {
	// Consult https://kit.svelte.dev/docs/integrations#preprocessors
	// for more information about preprocessors
	preprocess: vitePreprocess(),

	kit: {
		// adapter-vercel direkt statt adapter-auto: adapter-auto lädt auf Vercel adapter-vercel@4,
		// das nur Node 18/20 unterstützt. Die Laufzeit folgt der Node-Version aus "engines" bzw. Vercel.
		adapter: adapter()
	}
};

export default config;
