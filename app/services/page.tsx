import type { Metadata } from 'next';
import PageShell from '@/components/chrome/PageShell';
import PageCta from '@/components/chrome/PageCta';
import { pageMetadata } from '@/lib/site';
import ServiceRow from '@/components/services/ServiceRow';

export const metadata: Metadata = pageMetadata('Services', 'Web development, Shopify store development, frontend architecture, motion, performance optimisation and technical consulting by Dilpreet Singh.', '/services');

export default function Services() {
  return (
    <PageShell eyebrow="CH.03 / CAPABILITIES" title="How I can help.">
      <ServiceRow />
      <PageCta />
    </PageShell>
  );
}
