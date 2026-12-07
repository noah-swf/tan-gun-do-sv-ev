import { getClient } from '$lib/server/sanity/client';
import groq from 'groq';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
  const query = groq`*[_type == "probetraining"][0]{
    title,
    heroImage,
    heroText,
    contactPersons[]->{
      name,
      image,
      roles,
      taekwondoSeit,
      graduierung
    }
  }`;

  const probetraining = await getClient(locals.preview).fetch(query);

  return {
    probetraining
  };
};
