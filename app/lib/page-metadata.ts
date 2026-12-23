import type { Metadata } from 'next';
import brand from '../refresh-data.json';

const baseUrl = 'https://websitedesignoutsource.com';
const siteName = brand.brand;
const defaultTitle = 'Website Design Outsource | Philippines web design production';
const defaultDescription = 'Plan and hand off website design, page production, responsive QA, and source-file delivery to a Philippines-based web team.';
const defaultImage = { url: brand.homeImage, alt: brand.homeImageAlt };
type SharingImage = { url: string; alt: string };

/** Keep canonical, sharing and Twitter metadata in agreement for a public page. */
export function withPageSharing(metadata: Metadata, canonicalPath: string, image: SharingImage = defaultImage, type: 'website' | 'article' = 'website'): Metadata {
  const canonical = new URL(canonicalPath, baseUrl).href.replace(/\/$/, '');
  const title = typeof metadata.title === 'string' ? metadata.title : defaultTitle;
  const description = metadata.description || defaultDescription;
  const shareImage = { url: new URL(image.url, baseUrl).href, alt: image.alt };
  return {
    ...metadata,
    alternates: { ...metadata.alternates, canonical },
    openGraph: { title, description, url: canonical, siteName, type, images: [shareImage] },
    twitter: { card: 'summary_large_image', title, description, images: [shareImage] },
  };
}
