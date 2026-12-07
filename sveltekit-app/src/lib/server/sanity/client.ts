import { client } from '$lib/sanity/client';
import { token } from '$lib/server/sanity/api';

export const serverClient = client.withConfig({
	token,
	useCdn: false,
	stega: true
});

// Stega strings are only needed for Visual Editing overlays; for visitors they just bloat the
// HTML. Published content can come from the faster Sanity CDN.
const publishedClient = serverClient.withConfig({
	useCdn: true,
	stega: false,
	perspective: 'published'
});

/** For direct `fetch()` calls in load functions (pages using `loadQuery` handle this themselves). */
export function getClient(preview = false) {
	return preview ? serverClient : publishedClient;
}
