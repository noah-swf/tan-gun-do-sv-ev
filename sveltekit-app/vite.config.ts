import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
	plugins: [sveltekit(), tailwindcss()],
	optimizeDeps: {
		// SvelteKit passes absolute route globs, which don't match on Windows. Vite then discovers
		// deps only on first navigation, re-optimizes and reloads the page (dev-only 500s/504s).
		entries: ['src/routes/**/+*.{svelte,js,ts}', '!src/routes/**/+*server.*']
	}
});
