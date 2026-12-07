import imageUrlBuilder from '@sanity/image-url';
import type { Image } from '@sanity/types';
import { projectId, dataset } from './api';

// Built from projectId/dataset instead of the Sanity client to keep @sanity/client out of the browser bundle.
const builder = imageUrlBuilder({ projectId, dataset });

// auto('format') serves WebP/AVIF where supported. Always set a width or height,
// otherwise the original upload is delivered at full resolution.
export function urlFor(source: Image) {
	return builder.image(source).auto('format');
}

interface SrcsetOptions {
	/** width / height; crops server-side (hotspot-aware) instead of keeping the original ratio */
	aspect?: number;
	quality?: number;
}

export function srcsetFor(source: Image, widths: number[], { aspect, quality }: SrcsetOptions = {}) {
	return widths
		.map((w) => {
			let img = urlFor(source).width(w);
			// fit('max') never upscales beyond the original
			img = aspect ? img.height(Math.round(w / aspect)).fit('crop') : img.fit('max');
			if (quality) img = img.quality(quality);
			return `${img.url()} ${w}w`;
		})
		.join(', ');
}
