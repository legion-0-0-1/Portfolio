'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useSound } from './SoundProvider';
import styles from './SoundPrompt.module.css';

export default function SoundPrompt() {
  const { showPrompt, enableSound, disableSound } = useSound();
  const pathname = usePathname();
  // Never cover the contact form: people arrive there straight from Store Marshal. The question stays
  // unanswered (nothing is saved), so it's still asked on the next page they open.
  const open = showPrompt && pathname !== '/contact';
  const [visible, setVisible] = useState(false);
  const mutedRef = useRef<HTMLButtonElement>(null);

  // Mount first, then flip the class on the next frame so the fade-in transition actually runs
  useEffect(() => {
    if (!open) {
      setVisible(false);
      return;
    }
    const id = requestAnimationFrame(() => {
      setVisible(true);
      // Start on the quiet option, so a stray Enter or Space never turns sound on
      mutedRef.current?.focus({ preventScroll: true });
    });
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && disableSound();
    window.addEventListener('keydown', onKey);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, disableSound]);

  if (!open) return null;

  return (
    <div className={`${styles.overlay} ${visible ? styles.isVisible : ''}`}>
      <div className={styles.card} role="dialog" aria-modal="true" aria-labelledby="sound-title" aria-describedby="sound-desc">
        <h2 id="sound-title" className={styles.title}>Enable sound?</h2>
        <p id="sound-desc" className={styles.desc}>
          This site has subtle ambient audio and interface sounds. You can change this anytime from the bar at the
          bottom of the screen.
        </p>
        <div className={styles.buttons}>
          <button ref={mutedRef} type="button" className={`${styles.btn} ${styles.btnSecondary}`} onClick={disableSound}>
            Keep Muted
          </button>
          <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={enableSound}>
            Enable Sound
          </button>
        </div>
      </div>
    </div>
  );
}
