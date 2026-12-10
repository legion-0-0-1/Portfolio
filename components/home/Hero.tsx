'use client';

import { usePageTransition } from '@/components/system/PageTransition';
import { useMagnetic } from '@/lib/useMagnetic';
import { useState, useEffect } from 'react';
import AsciiCore from './AsciiCore';
import { LOCATION } from '@/lib/constants';
import styles from './Hero.module.css';

export default function Hero() {
  const { linkClick } = usePageTransition();
  const [year, setYear] = useState<number | null>(null);

  const btnPrimary = useMagnetic();
  const btnSecondary = useMagnetic();

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  return (
    <section className={styles.hero}>
      <div className={`${styles.bracket} ${styles.bracketTL}`} aria-hidden="true"></div>
      <div className={`${styles.bracket} ${styles.bracketBR}`} aria-hidden="true"></div>
      <div className={styles.ghost} aria-hidden="true">00</div>
      
      <div className={styles.grid}>
        <div className={styles.left}>
          <p className={styles.eyebrow}>
            <span className={styles.eyebrowDot} aria-hidden="true"></span>
            Dilpreet Singh · Web &amp; Shopify developer · {LOCATION}
          </p>
          <h1 className={styles.title}>
            <span className={styles.lineWrapper}>
              <span className={`${styles.lineInner} ${styles.line1}`}>
                I build digital
              </span>
            </span>
            <span className={styles.lineWrapper}>
              <span className={`${styles.lineInner} ${styles.line2}`}>
                experiences that
              </span>
            </span>
            <span className={styles.lineWrapper}>
              <span className={`${styles.lineInner} ${styles.line3}`}>
                <span className={styles.stroke}>think</span>{' '}
                <span className={styles.serifItalic}>beyond</span>
              </span>
            </span>
            <span className={styles.lineWrapper}>
              <span className={`${styles.lineInner} ${styles.line4}`}>
                the screen.
              </span>
            </span>
          </h1>
          <p className={styles.support}>
            I&apos;m an independent web developer crafting fast, interactive websites — from custom Shopify stores
            to React and Next.js apps.
          </p>
          <div className={styles.ctas}>
            <a 
              href="/work" 
              onClick={linkClick('/work')}
              className={styles.btnPrimary}
              ref={btnPrimary.ref as React.RefObject<HTMLAnchorElement>}
              onMouseMove={btnPrimary.onMouseMove}
              onMouseLeave={btnPrimary.onMouseLeave}
            >
              Explore my work
            </a>
            <a 
              href="/contact" 
              onClick={linkClick('/contact')}
              className={styles.btnSecondary}
              ref={btnSecondary.ref as React.RefObject<HTMLAnchorElement>}
              onMouseMove={btnSecondary.onMouseMove}
              onMouseLeave={btnSecondary.onMouseLeave}
            >
              Let's collaborate
            </a>
          </div>
        </div>
        
        <div className={styles.right} aria-hidden="true">
          <AsciiCore />
        </div>
      </div>
      
      <div className={styles.spine} aria-hidden="true">
        <span>Independent Developer</span>
        <span className={styles.spineDot}></span>
        <span>Building for the web</span>
        <span className={styles.spineDot}></span>
        <span>{LOCATION}</span>
        {year && (
          <>
            <span className={styles.spineDot}></span>
            <span>{year}</span>
          </>
        )}
      </div>
    </section>
  );
}
