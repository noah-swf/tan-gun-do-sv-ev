import { getClient } from '$lib/server/sanity/client';
import { datenschutzQuery } from '$lib/sanity/queries';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	const datenschutz = await getClient(locals.preview).fetch(datenschutzQuery);
	return {
		datenschutz
	};
};
