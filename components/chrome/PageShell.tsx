import Reveal from '@/components/system/Reveal';
import styles from './PageShell.module.css';

type PageShellProps = {
  eyebrow: string;
  title: React.ReactNode;
  intro?: React.ReactNode;
  children: React.ReactNode;
};

/** Shared layout for the inner pages: centred container, chapter eyebrow, page title, optional lead. */
export default function PageShell({ eyebrow, title, intro, children }: PageShellProps) {
  return (
    <main id="main" className={styles.page}>
      <Reveal as="header" className={styles.header}>
        <p className={styles.eyebrow}>{eyebrow}</p>
        <h1 className={styles.title}>{title}</h1>
        {intro && <div className={styles.intro}>{intro}</div>}
      </Reveal>
      <Reveal delay={120}>{children}</Reveal>
    </main>
  );
}
