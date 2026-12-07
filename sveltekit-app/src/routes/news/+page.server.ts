import type { PageServerLoad } from './$types';
import { getClient } from '$lib/server/sanity/client';
import type { Post } from '$lib/sanity/queries';
import type { Config } from '@sveltejs/adapter-vercel';
import { isr } from '$lib/server/isr';
import groq from 'groq';

// Without allowQuery, ISR ignores ?page= and would serve page 1 for every page.
export const config: Config = {
    isr: isr(['page', 'loadMore'])
};

const POSTS_PER_PAGE = 6;

export const load: PageServerLoad = async ({ url, locals }) => {
    const sanity = getClient(locals.preview);
    const page = parseInt(url.searchParams.get('page') || '0');
    const loadMore = url.searchParams.get('loadMore') === 'true';
    
    try {
        // Get total count
        const countQuery = groq`count(*[_type == "newsPost" && defined(slug.current)])`;
        const totalPosts = await sanity.fetch<number>(countQuery);
        
        if (loadMore) {
            // Mobile: load multiple pages worth of posts
            const postsToLoad = (page + 1) * POSTS_PER_PAGE;
            const postsQuery = groq`*[_type == "newsPost" && defined(slug.current)] | order(_createdAt desc)[0...${postsToLoad}]`;
            const posts = await sanity.fetch<Post[]>(postsQuery);
            return { posts, totalPosts };
        } else {
            // Desktop: load only current page
            const start = page * POSTS_PER_PAGE;
            const end = start + POSTS_PER_PAGE;
            const postsQuery = groq`*[_type == "newsPost" && defined(slug.current)] | order(_createdAt desc)[${start}...${end}]`;
            const posts = await sanity.fetch<Post[]>(postsQuery);
            return { posts, totalPosts, currentPage: page };
        }
    } catch (error) {
        console.error('Failed to load news posts', error);
        return { posts: [] as Post[], totalPosts: 0, currentPage: 0 };
    }
};