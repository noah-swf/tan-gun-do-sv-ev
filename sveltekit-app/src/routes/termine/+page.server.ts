import type { PageServerLoad } from './$types';
import { getClient } from '$lib/server/sanity/client';
import type { Event } from '$lib/sanity/queries';
import type { Config } from '@sveltejs/adapter-vercel';
import { isr } from '$lib/server/isr';
import groq from 'groq';

// Without allowQuery, ISR ignores ?page= and would serve page 1 for every page.
export const config: Config = {
    isr: isr(['page', 'loadMore'])
};

const EVENTS_PER_PAGE = 5;

export const load: PageServerLoad = async ({ url, locals }) => {
    const sanity = getClient(locals.preview);
    const pageParam = Number.parseInt(url.searchParams.get('page') ?? '0', 10);
    const page = Number.isNaN(pageParam) || pageParam < 0 ? 0 : pageParam;
    const loadMore = url.searchParams.get('loadMore') === 'true';

    try {
        const countQuery = groq`count(*[_type == "event" && (date >= now() || !defined(date))])`;
        const totalEvents = await sanity.fetch<number>(countQuery);

        if (loadMore) {
            const eventsToLoad = (page + 1) * EVENTS_PER_PAGE;
            const eventsQuery = groq`*[_type == "event" && (date >= now() || !defined(date))] | order(coalesce(date, "9999-12-31"), _createdAt asc)[0...${eventsToLoad}]`;
            const events = await sanity.fetch<Event[]>(eventsQuery);
            return { events, totalEvents, currentPage: page, eventsPerPage: EVENTS_PER_PAGE };
        }

        const start = page * EVENTS_PER_PAGE;
        const end = start + EVENTS_PER_PAGE;
        const eventsQuery = groq`*[_type == "event" && (date >= now() || !defined(date))] | order(coalesce(date, "9999-12-31"), _createdAt asc)[${start}...${end}]`;
        const events = await sanity.fetch<Event[]>(eventsQuery);
        return { events, totalEvents, currentPage: page, eventsPerPage: EVENTS_PER_PAGE };
    } catch (error) {
        console.error('Failed to load events', error);
        return { events: [] as Event[], totalEvents: 0, currentPage: 0, eventsPerPage: EVENTS_PER_PAGE };
    }
};
