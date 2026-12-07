import { getClient } from '$lib/server/sanity/client';
import { impressumQuery } from '$lib/sanity/queries';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	const impressum = await getClient(locals.preview).fetch(impressumQuery);
	return {
		impressum
	};
};
