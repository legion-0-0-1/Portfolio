import styles from './ProjectFeatured.module.css';

const YEAR = '2026';

export default function ProjectFeatured() {
  return (
    <article className={styles.card}>
      <div className={styles.media}>
        <div className={styles.glow} aria-hidden="true"></div>
        
        {/* eslint-disable-next-line @next/next/no-img-element -- remote screenshot service */}
        <img
          src="https://api.microlink.io/?url=https%3A%2F%2Fsection-forge.vercel.app%2F&screenshot=true&meta=false&embed=screenshot.url" 
          alt="Screenshot of the Section Forge app dashboard"
          className={styles.image}
          width={1280}
          height={720}
          loading="lazy"
          decoding="async"
        />
        
        <div className={styles.cornerGroupTop} aria-hidden="true">
          <span className={styles.corner}>FIG. 01</span>
          <span className={styles.corner}>WEB/PRODUCT</span>
        </div>
        <div className={styles.cornerGroupBottom} aria-hidden="true">
          <span className={styles.corner}>16:9</span>
          <span className={styles.corner}>{YEAR}</span>
        </div>
      </div>
      
      <div className={styles.body}>
        <h3 className={styles.title}>Section <span className={styles.titleRed}>Forge</span></h3>
        <p className={styles.desc}>
          A dynamic UI generation tool that allows users to forge, customize, and export production-ready React components instantly.
        </p>
        <a href="https://section-forge.vercel.app/" target="_blank" rel="noopener noreferrer" className={styles.link}>
          Explore Section Forge <span aria-hidden="true">↗</span>
          <span className={styles.srOnly}> (opens in a new tab)</span>
        </a>
        
        <div className={styles.metaGrid}>
          <div>
            <div className={styles.metaLabel}>Role</div>
            <div className={styles.metaValue}>Developer, Designer, Ideator</div>
          </div>
          <div>
            <div className={styles.metaLabel}>Year</div>
            <div className={styles.metaValue}>{YEAR}</div>
          </div>
          <div>
            <div className={styles.metaLabel}>Technologies</div>
            <div className={styles.metaValue}>React, TypeScript, Tailwind CSS</div>
          </div>
          <div>
            <div className={styles.metaLabel}>Status</div>
            <div className={styles.metaValue}>Up and Running</div>
          </div>
        </div>
      </div>
    </article>
  );
}