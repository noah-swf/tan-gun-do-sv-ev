import type { PageServerLoad } from './$types';
import { getClient } from '$lib/server/sanity/client';
import { aboutUsQuery } from '$lib/sanity/queries';

export const load: PageServerLoad = async ({ locals }) => {
    const sanity = getClient(locals.preview);
    const data = await sanity.fetch(aboutUsQuery);
    return {
        aboutUs: data
    };
};
