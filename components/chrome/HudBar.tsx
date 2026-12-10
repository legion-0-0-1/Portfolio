'use client';

import { useState, useEffect } from 'react';
import { STATUS_MESSAGES, LOCATION } from '@/lib/constants';
import { useSound } from '@/components/system/SoundProvider';
import { OPEN_PALETTE_EVENT } from '@/components/system/CommandPalette';
import styles from './chrome.module.css';

export default function HudBar() {
  const [isMac, setIsMac] = useState(false);
  const [year, setYear] = useState<number | null>(null);
  const [statusIndex, setStatusIndex] = useState(0);
  const { enabled, toggle } = useSound();

  useEffect(() => {
    setIsMac(/mac|iphone|ipad/i.test(navigator.userAgent));
    setYear(new Date().getFullYear());

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(() => setStatusIndex((i) => (i + 1) % STATUS_MESSAGES.length), 4000);
    return () => clearInterval(id);
  }, []);

  const openPalette = () => window.dispatchEvent(new Event(OPEN_PALETTE_EVENT));

  return (
    <div className={styles.hudBar}>
      <div className={styles.hudLeft}>
        <span>
          ©{year ? ` ${year}` : ''} {LOCATION}
        </span>
        <span className={styles.hudStatus} key={statusIndex} aria-live="off">
          <span className={styles.hudStatusDot} aria-hidden="true" />
          {STATUS_MESSAGES[statusIndex]}
        </span>
      </div>
      <div className={styles.hudRight}>
        <button
          type="button"
          className={styles.hudChip}
          onClick={openPalette}
          aria-label="Open command menu"
          aria-keyshortcuts={isMac ? 'Meta+K' : 'Control+K'}
        >
          {isMac ? '⌘K' : 'Ctrl K'}
        </button>

        <button
          type="button"
          className={styles.soundToggle}
          onClick={toggle}
          aria-pressed={enabled}
          aria-label={enabled ? 'Turn sound off' : 'Turn sound on'}
        >
          <span className={styles.soundBars} aria-hidden="true">
            <span className={styles.soundBar} />
            <span className={styles.soundBar} />
            <span className={styles.soundBar} />
          </span>
          {enabled ? 'Sound On' : 'Sound Off'}
        </button>
      </div>
    </div>
  );
}
