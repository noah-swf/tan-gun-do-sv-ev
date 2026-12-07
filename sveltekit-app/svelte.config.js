import adapter from '@sveltejs/adapter-vercel';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte'

/** @type {import('@sveltejs/kit').Config} */
const config = {
	// Consult https://kit.svelte.dev/docs/integrations#preprocessors
	// for more information about preprocessors
	preprocess: vitePreprocess(),

	kit: {
		// fra1 instead of Vercel's default iad1 (US East): visitors are in Germany.
		adapter: adapter({ regions: ['fra1'] })
	}
};

export default config;
