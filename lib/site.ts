import { CONTACT_LINKS, EMAIL, LOCATION } from './constants';

/**
 * Canonical site URL used for metadata, sitemap, robots and structured data.
 * Set NEXT_PUBLIC_SITE_URL (e.g. https://yourdomain.com) once you have a custom domain.
 * On Vercel it falls back to the production URL automatically.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000')
).replace(/\/$/, '');

export const SITE = {
  name: 'Dilpreet Singh',
  title: 'Dilpreet Singh — Web Developer & Shopify Developer',
  shortDescription: 'Independent web developer building fast, interactive websites.',
  description:
    'Dilpreet Singh is an independent web developer and Shopify developer from India, building fast, interactive websites with React, Next.js, Shopify Liquid and WebGL. Available for freelance projects.',
  jobTitle: 'Web Developer',
  location: LOCATION,
  email: EMAIL,
  keywords: [
    'Dilpreet Singh',
    'Dilpreet Singh developer',
    'Dilpreet Singh portfolio',
    'web developer',
    'freelance web developer',
    'frontend developer',
    'Shopify developer',
    'Shopify theme developer',
    'React developer',
    'Next.js developer',
    'web developer India',
    'Shopify developer India',
    'creative developer',
    'portfolio',
  ],
  sameAs: CONTACT_LINKS.filter((l) => l.type === 'url').map((l) => l.href),
  skills: ['Web Development', 'Shopify', 'Liquid', 'Headless Commerce', 'React', 'Next.js', 'JavaScript', 'TypeScript', 'Tailwind CSS', 'Node.js', 'Cloudflare Workers', 'Three.js', 'WebGL', 'CSS Animation', 'Frontend Performance'],
};

export const absoluteUrl = (path = '/') => `${SITE_URL}${path === '/' ? '' : path}`;

/** Full per-page metadata (Next.js replaces nested objects like openGraph rather than merging them). */
export function pageMetadata(title: string, description: string, path: string) {
  const fullTitle = `${title} — ${SITE.name}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: 'website' as const, url: path, siteName: SITE.name, title: fullTitle, description, locale: 'en_US' },
    twitter: { card: 'summary_large_image' as const, title: fullTitle, description },
  };
}
