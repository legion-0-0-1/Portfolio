import Image from 'next/image';
import styles from './ProjectFeatured.module.css';

const YEAR = '2026';
const LIVE_URL = 'https://section-forge.vercel.app/';

export default function ProjectFeatured() {
  return (
    <article className={styles.card}>
      <a href={LIVE_URL} target="_blank" rel="noopener noreferrer" className={styles.media} aria-label="Open the live Section Forge site (opens in a new tab)">
        <div className={styles.glow} aria-hidden="true"></div>

        <Image
          src="/work/section-forge.png"
          alt="Section Forge editor with a demo storefront open: element palette on the left, live canvas in the middle, page settings on the right"
          className={styles.image}
          width={2160}
          height={1350}
          sizes="(min-width: 1024px) 60vw, 100vw"
          priority
        />

        <span className={styles.hint} aria-hidden="true">
          Open live site <span className={styles.hintArrow}>↗</span>
        </span>

        <div className={styles.cornerGroupTop} aria-hidden="true">
          <span className={styles.corner}>FIG. 01</span>
          <span className={styles.corner}>WEB/PRODUCT</span>
        </div>
        <div className={styles.cornerGroupBottom} aria-hidden="true">
          <span className={styles.corner}>EDITOR VIEW</span>
          <span className={styles.corner}>{YEAR}</span>
        </div>
      </a>

      <div className={styles.body}>
        <h3 className={styles.title}>
          Section <span className={styles.titleRed}>Forge</span>
        </h3>
        <p className={styles.desc}>
          A visual section builder: design storefront sections on a live canvas, then export clean HTML, CSS or
          Shopify Liquid. Projects are saved right in the browser.
        </p>
        <a href={LIVE_URL} target="_blank" rel="noopener noreferrer" className={styles.link}>
          Visit live site <span aria-hidden="true">↗</span>
          <span className={styles.srOnly}> (opens in a new tab)</span>
        </a>

        <dl className={styles.metaGrid}>
          <div>
            <dt className={styles.metaLabel}>Role</dt>
            <dd className={styles.metaValue}>Developer, Designer, Ideator</dd>
          </div>
          <div>
            <dt className={styles.metaLabel}>Year</dt>
            <dd className={styles.metaValue}>{YEAR}</dd>
          </div>
          <div>
            <dt className={styles.metaLabel}>Technologies</dt>
            <dd className={styles.metaValue}>React, TypeScript, Tailwind CSS</dd>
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
