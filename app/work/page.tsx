import type { Metadata } from 'next';
import PageShell from '@/components/chrome/PageShell';
import { pageMetadata } from '@/lib/site';
import { PROJECTS, projectName } from '@/lib/projects';
import { balanceRows } from '@/lib/balanceRows';
import ProjectFeatured from '@/components/work/ProjectFeatured';
import styles from '@/components/work/ProjectFeatured.module.css';

export const metadata: Metadata = pageMetadata('Work', 'Selected work by Dilpreet Singh, including Section Forge, a visual section builder for storefronts, and Store Marshal, a free Shopify store audit.', '/work');

export default function Work() {
  const { tracks, starts } = balanceRows(PROJECTS.length);

  return (
    <PageShell eyebrow="CH.02 / SELECTED WORK" title="Things I've built.">
      <div className={styles.list} style={{ '--tracks': tracks } as React.CSSProperties}>
        {PROJECTS.map((project, index) => (
          <ProjectFeatured key={projectName(project)} project={project} index={index} start={starts[index]} />
        ))}
      </div>
    </PageShell>
  );
}
