import Image from 'next/image';
import { projectName, type Project } from '@/lib/projects';
import styles from './ProjectFeatured.module.css';

/** `start` is the grid track the card begins on (see lib/balanceRows.ts) */
type Props = { project: Project; index: number; start: number };

export default function ProjectFeatured({ project, index, start }: Props) {
  const { title, desc, live, image, category, view, year, role, tech } = project;
  const name = projectName(project);

  return (
    <article className={styles.card} style={{ '--start': start } as React.CSSProperties}>
      <a
        href={live}
        target="_blank"
        rel="noopener noreferrer"
        className={styles.media}
        aria-label={`Open the live ${name} site (opens in a new tab)`}
      >
        <div className={styles.glow} aria-hidden="true"></div>

        <Image
          src={image.src}
          alt={image.alt}
          className={styles.image}
          width={2160}
          height={1350}
          sizes="(min-width: 768px) 46vw, 100vw"
          priority={index === 0}
        />

        <span className={styles.hint} aria-hidden="true">
          Open live site <span className={styles.hintArrow}>↗</span>
        </span>

        <div className={styles.cornerGroupBottom} aria-hidden="true">
          <span className={styles.corner}>FIG. {String(index + 1).padStart(2, '0')} / {view}</span>
          <span className={styles.corner}>{category}</span>
        </div>
      </a>

      <div className={styles.body}>
        <h2 className={styles.title}>
          {title.first} <span className={styles.titleRed}>{title.accent}</span>
        </h2>
        <p className={styles.desc}>{desc}</p>
        <div className={styles.actions}>
          <a href={live} target="_blank" rel="noopener noreferrer" className={styles.link}>
            Visit live site <span aria-hidden="true">↗</span>
            <span className={styles.srOnly}> for {name} (opens in a new tab)</span>
          </a>
        </div>

        <dl className={styles.metaGrid}>
          <div>
            <dt className={styles.metaLabel}>Role</dt>
            <dd className={styles.metaValue}>{role}</dd>
          </div>
          <div>
            <dt className={styles.metaLabel}>Year</dt>
            <dd className={styles.metaValue}>{year}</dd>
          </div>
          <div>
            <dt className={styles.metaLabel}>Technologies</dt>
            <dd className={styles.metaValue}>{tech}</dd>
          </div>
          <div>
            <dt className={styles.metaLabel}>Status</dt>
            <dd className={styles.metaValue}>Live</dd>
          </div>
        </dl>
      </div>
    </article>
  );
}
