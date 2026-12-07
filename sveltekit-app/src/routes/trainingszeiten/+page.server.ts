import { getClient } from '$lib/server/sanity/client';
import { trainingszeitenQuery, type Trainingszeiten } from '$lib/sanity/queries';
import type { PageServerLoad } from './$types';

const DAY_ORDER = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];

export const load: PageServerLoad = async ({ locals }) => {
	const trainingszeiten = await getClient(locals.preview).fetch<Trainingszeiten[]>(trainingszeitenQuery);
	trainingszeiten.sort((a, b) => DAY_ORDER.indexOf(a.day) - DAY_ORDER.indexOf(b.day));
	return { trainingszeiten };
};
