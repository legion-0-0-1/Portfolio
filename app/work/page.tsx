import type { Metadata } from 'next';
import PageShell from '@/components/chrome/PageShell';
import { pageMetadata } from '@/lib/site';
import ProjectFeatured from '@/components/work/ProjectFeatured';

export const metadata: Metadata = pageMetadata('Work', 'Selected work by Dilpreet Singh, including Section Forge — a tool for building and exporting production-ready UI sections.', '/work');

export default function Work() {
  return (
    <PageShell eyebrow="CH.02 / SELECTED WORK" title="Things I've built.">
      <ProjectFeatured />
    </PageShell>
  );
}
