'use client';

import Image from 'next/image';
import { useRef } from 'react';
import styles from './ProjectFeatured.module.css';

const YEAR = '2026';
const LIVE_URL = 'https://section-forge.vercel.app/';

export default function ProjectFeatured() {
  const linkRef = useRef<HTMLAnchorElement>(null);

  // People naturally click the screenshot first — bring the "Visit live site" button into view and flash it.
  const revealLink = () => {
    const link = linkRef.current;
    if (!link) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const r = link.getBoundingClientRect();
    const fullyVisible = r.top >= 80 && r.bottom <= window.innerHeight - 60;
    if (!fullyVisible) link.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
    link.focus({ preventScroll: true });
    link.classList.remove(styles.pulse);
    void link.offsetWidth; // restart the animation if clicked again
    link.classList.add(styles.pulse);
  };

  return (
    <article className={styles.card}>
      <button type="button" className={styles.media} onClick={revealLink} aria-label="Show the link to the live Section Forge site">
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
          View live site <span className={styles.hintArrow}>→</span>
        </span>

        <div className={styles.cornerGroupTop} aria-hidden="true">
          <span className={styles.corner}>FIG. 01</span>
          <span className={styles.corner}>WEB/PRODUCT</span>
        </div>
        <div className={styles.cornerGroupBottom} aria-hidden="true">
          <span className={styles.corner}>EDITOR VIEW</span>
          <span className={styles.corner}>{YEAR}</span>
        </div>
      </button>

      <div className={styles.body}>
        <h3 className={styles.title}>
          Section <span className={styles.titleRed}>Forge</span>
        </h3>
        <p className={styles.desc}>
          A visual section builder: design storefront sections on a live canvas, then export clean HTML, CSS or
          Shopify Liquid. Projects are saved right in the browser.
        </p>
        <a ref={linkRef} href={LIVE_URL} target="_blank" rel="noopener noreferrer" className={styles.link}>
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
