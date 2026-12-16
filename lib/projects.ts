export type Project = {
  /** Title is shown as "first accent", with the accent in crimson */
  title: { first: string; accent: string };
  desc: string;
  /** Live site */
  live: string;
  image: { src: string; alt: string };
  category: string;
  view: string;
  year: string;
  role: string;
  tech: string;
};

export const STORE_MARSHAL_URL = 'https://store-marshal.legion-webdev.workers.dev/';

/** Everything on the Work page and in the command menu, in display order. */
export const PROJECTS: Project[] = [
  {
    title: { first: 'Section', accent: 'Forge' },
    desc: 'A visual section builder: design storefront sections on a live canvas, then export clean HTML, CSS or Shopify Liquid. Projects are saved right in the browser.',
    live: 'https://section-forge.vercel.app/',
    image: {
      src: '/work/section-forge.png',
      alt: 'Section Forge editor with a demo storefront open: element palette on the left, live canvas in the middle, page settings on the right',
    },
    category: 'Web/Product',
    view: 'Editor view',
    year: '2026',
    role: 'Developer, Designer, Ideator',
    tech: 'React, TypeScript, Tailwind CSS',
  },
  {
    title: { first: 'Store', accent: 'Marshal' },
    desc: 'A free audit for any Shopify store. It checks speed, products, search listing and trust pages, then shows what to fix first, in plain words for the owner and code for the developer.',
    live: STORE_MARSHAL_URL,
    image: {
      src: '/work/store-marshal.png',
      alt: 'Store Marshal home page: a store address field beside a colourful seven-floor building, one floor for each part of the audit',
    },
    category: 'Shopify/Tool',
    view: 'Home page',
    year: '2026',
    role: 'Developer, Designer, Ideator',
    tech: 'JavaScript, Node.js, Lighthouse, Cloudflare Workers',
  },
];

export const projectName = (p: Project) => `${p.title.first} ${p.title.accent}`;
