import type { Metadata } from 'next';
import Link from 'next/link';
import PageShell from '@/components/chrome/PageShell';

export const metadata: Metadata = {
  title: 'Page not found',
  description: 'This page does not exist or has moved.',
  // Replace the site-wide values: a missing page shouldn't be indexed or point at the home page
  robots: { index: false, follow: true },
  alternates: {},
};

export default function NotFound() {
  return (
    <PageShell
      eyebrow="ERR.404 / SIGNAL LOST"
      title="This page doesn't exist."
      intro={<p>The link may be broken, or the page may have moved.</p>}
    >
      <Link
        href="/"
        style={{
          display: 'inline-block',
          fontFamily: 'var(--font-mono)',
          fontSize: '0.8rem',
          textTransform: 'uppercase',
          borderBottom: '1px solid var(--crimson)',
          paddingBottom: '4px',
        }}
      >
        ← Back to home
      </Link>
    </PageShell>
  );
}
