'use client';

import Link from 'next/link';
import { usePageTransition } from '@/components/system/PageTransition';
import styles from './PageCta.module.css';

/** Closing call to action for pages that would otherwise end without a next step. */
export default function PageCta() {
  const { linkClick } = usePageTransition();

  return (
    <section className={styles.cta} aria-labelledby="cta-heading">
      <div>
        <h2 id="cta-heading" className={styles.heading}>Have a project in mind?</h2>
        <p className={styles.text}>Tell me what you&apos;re building and where you need a hand.</p>
      </div>
      <Link href="/contact" onClick={linkClick('/contact')} className={styles.button}>
        Start a project <span aria-hidden="true">→</span>
      </Link>
    </section>
  );
}
