import { error, json } from '@sveltejs/kit';
import { timingSafeEqual } from 'node:crypto';
import { ISR_BYPASS_TOKEN } from '$lib/server/isr';
import type { RequestHandler } from './$types';

/**
 * Refreshes the ISR cache right after content is published, instead of waiting for expiry.
 *
 * Sanity webhook (sanity.io/manage → API → Webhooks):
 *   URL:        https://www.tangundo.de/api/revalidate
 *   Method:     POST
 *   Header:     x-revalidate-secret: <ISR_BYPASS_TOKEN>
 *   Projection: {_type, "slug": slug.current}
 *   Trigger:    Create, Update, Delete
 *
 * All pages are refreshed on every change: there are few, and most show content from several
 * document types. Paginated variants (?page=) are left to expire.
 */

const PAGES = [
	'/',
	'/news',
	'/termine',
	'/ueber-uns',
	'/kontakt',
	'/probetraining',
	'/trainingszeiten',
	'/impressum',
	'/datenschutz'
];

function isValidSecret(secret: string | null, expected: string) {
	if (!secret) return false;
	const a = Buffer.from(secret);
	const b = Buffer.from(expected);
	return a.length === b.length && timingSafeEqual(a, b);
}

export const POST: RequestHandler = async ({ request, url }) => {
	const token = ISR_BYPASS_TOKEN;
	if (!token) error(503, 'ISR_BYPASS_TOKEN is not set');
	if (!isValidSecret(request.headers.get('x-revalidate-secret'), token)) {
		error(401, 'Invalid secret');
	}

	const body = (await request.json().catch(() => ({}))) as { slug?: unknown };
	const paths = [...PAGES];
	if (typeof body.slug === 'string' && body.slug) {
		paths.push(`/post/${encodeURIComponent(body.slug)}`);
	}

	// Pages and their __data.json (client-side navigation) are separate cache entries.
	const targets = paths.flatMap((p) => [p, p === '/' ? '/__data.json' : `${p}/__data.json`]);

	// Global fetch, not event.fetch: the request must go through Vercel's ISR layer.
	const results = await Promise.allSettled(
		targets.map((p) =>
			fetch(new URL(p, url.origin), {
				method: 'HEAD',
				headers: { 'x-prerender-revalidate': token }
			})
		)
	);

	const failed = targets.filter((_, i) => results[i].status === 'rejected');
	return json({ revalidated: targets.length - failed.length, failed });
};
