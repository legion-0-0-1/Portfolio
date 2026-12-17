'use client';

import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import styles from './Preloader.module.css';

const DURATION = 1500; // ms the counter takes to reach 100
const HOLD = 200; // ms to hold at 100 before wiping away
const SEEN_KEY = 'preloader-seen';

export default function Preloader() {
  const pathname = usePathname();
  // Visitors who land on the contact page get the form straight away, without the intro
  const [landedOnContact] = useState(pathname === '/contact');
  const [count, setCount] = useState(0);
  const [state, setState] = useState<'loading' | 'done' | 'skipped'>(landedOnContact ? 'skipped' : 'loading');

  useEffect(() => {
    if (landedOnContact) {
      document.body.classList.add('loaded');
      return;
    }

    const finish = (how: 'done' | 'skipped') => {
      setState(how);
      document.body.classList.add('loaded');
      try {
        localStorage.setItem(SEEN_KEY, '1');
      } catch {
        /* ignore */
      }
    };

    let seen = false;
    try {
      seen = localStorage.getItem(SEEN_KEY) === '1';
    } catch {
      /* ignore */
    }
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Already seen on an earlier visit, or the user prefers less motion: get out of the way immediately.
    if (seen || prefersReduced) {
      finish('skipped');
      return;
    }

    const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
    const start = performance.now();
    let frame = 0;

    const animate = (now: number) => {
      const progress = Math.min((now - start) / DURATION, 1);
      setCount(Math.floor(easeOutCubic(progress) * 100));
      if (progress < 1) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);

    // Completion is driven by a timer, not by animation frames, so the site still
    // reveals itself if rAF is throttled (background tab, low-power mode, etc.)
    const doneTimer = setTimeout(() => {
      setCount(100);
      finish('done');
    }, DURATION + HOLD);

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(doneTimer);
    };
  }, [landedOnContact]);

  return (
    <div
      className={`${styles.preloader} ${state === 'done' ? styles.done : ''} ${state === 'skipped' ? styles.skipped : ''}`}
      aria-hidden="true"
    >
      <div className={styles.counter}>{String(count).padStart(2, '0')}</div>
      <div className={styles.barContainer}>
        <div className={styles.barFill} style={{ transform: `scaleX(${count / 100})` }} />
      </div>
    </div>
  );
}
