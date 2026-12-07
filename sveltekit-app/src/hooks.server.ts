import { createRequestHandler, setServerClient } from '@sanity/svelte-loader';
import { isRedirect, type Handle } from '@sveltejs/kit';
import { sequence } from '@sveltejs/kit/hooks';
import { dev } from '$app/environment';
import { serverClient } from '$lib/server/sanity/client';
import { ISR_BYPASS_TOKEN } from '$lib/server/isr';

// Sets the client to be used by `loadQuery` when fetching data on the server.
// The loader will handle setting the correct fetch parameters, including
// perspective. This isn't a hook, but it's a good place to call this function
// as this file is executed once per app initialization.
setServerClient(serverClient);

const PREVIEW_ENABLE = '/preview/enable';
const PREVIEW_DISABLE = '/preview/disable';
const BYPASS_COOKIE = '__prerender_bypass';

// This convenience function sets up preview mode endpoints and attaches useful
// helpers to the `event.locals` Svelte object, such as a preconfigured
// `loadQuery` function and `preview` state.
// The default secret is random per server instance, which breaks the preview cookie as soon as
// Vercel routes a request to another instance; use a fixed one where available.
const sanityHandle = createRequestHandler(
	ISR_BYPASS_TOKEN
		? { preview: { secret: ISR_BYPASS_TOKEN, endpoints: { enable: PREVIEW_ENABLE, disable: PREVIEW_DISABLE } } }
		: undefined
);

// Pairs the Vercel ISR bypass cookie with Sanity preview mode, so preview requests skip the
// page cache and render drafts.
const isrPreviewBypass: Handle = async ({ event, resolve }) => {
	if (!ISR_BYPASS_TOKEN) return resolve(event);

	const { pathname } = event.url;
	const cookieOptions = {
		path: '/',
		httpOnly: true,
		secure: !dev,
		// The Presentation tool embeds the site in a cross-site iframe
		sameSite: dev ? 'lax' : 'none'
	} as const;

	if (pathname === PREVIEW_DISABLE) {
		event.cookies.delete(BYPASS_COOKIE, cookieOptions);
	}

	try {
		return await resolve(event);
	} catch (e) {
		// handlePreview throws a redirect only after the preview secret has been validated
		if (pathname === PREVIEW_ENABLE && isRedirect(e)) {
			event.cookies.set(BYPASS_COOKIE, ISR_BYPASS_TOKEN, cookieOptions);
		}
		throw e;
	}
};

export const handle = sequence(isrPreviewBypass, sanityHandle);
