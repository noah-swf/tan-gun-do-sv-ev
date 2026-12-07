import { env } from '$env/dynamic/private';

// Vercel ISR: pages are served from the CDN cache and re-rendered in the background after
// ISR_EXPIRATION seconds. /api/revalidate (Sanity webhook) refreshes them right after publishing.
//
// ISR_BYPASS_TOKEN (>= 32 chars) is
// - the `__prerender_bypass` cookie value that skips the cache; set when Sanity preview is enabled
//   (hooks.server.ts) so drafts are visible in the Presentation tool,
// - the Sanity preview secret (must be stable across serverless instances),
// - the secret for /api/revalidate.
export const ISR_BYPASS_TOKEN = env.ISR_BYPASS_TOKEN || undefined;

export const ISR_EXPIRATION = 60;

/** `allowQuery`: query params that get their own cache entry; all others are ignored by ISR. */
export function isr(allowQuery: string[] = []) {
	return {
		expiration: ISR_EXPIRATION,
		bypassToken: ISR_BYPASS_TOKEN,
		allowQuery
	};
}
