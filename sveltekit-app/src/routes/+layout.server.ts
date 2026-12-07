import type { Config } from '@sveltejs/adapter-vercel';
import { isr } from '$lib/server/isr';
import type { LayoutServerLoad } from './$types';

// Applies to all pages; paginated pages override it with their query params.
export const config: Config = {
	isr: isr()
};

export const load: LayoutServerLoad = (event) => {
	// The `event.locals.preview` value received here is set by the helper function
	// in `hooks.server.ts`. It indicates whether the app is in preview mode or not.
	const { preview } = event.locals;
	// As `event.locals` is only available on the server, we can expose the value
	// to the client by returning it here.
	return { preview };
};
