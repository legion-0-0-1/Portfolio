'use client';

import { createContext, useContext, useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import styles from './PageTransition.module.css';
import { useSound } from './SoundProvider';

type TransitionContextType = {
  navigate: (href: string) => void;
  /** onClick handler for internal <a>/<Link> elements: plays the transition on a plain left click,
   *  but leaves Ctrl/Cmd/Shift/middle clicks alone so "open in new tab" keeps working. */
  linkClick: (href: string) => (e: React.MouseEvent<HTMLAnchorElement>) => void;
  transitioning: boolean;
};

const TransitionContext = createContext<TransitionContextType | null>(null);

export function usePageTransition() {
  const context = useContext(TransitionContext);
  if (!context) throw new Error('usePageTransition must be used within PageTransitionProvider');
  return context;
}

const PUSH_AT = 560; // ms — route swaps while the screen is fully covered
const END_AT = 1250; // ms — wipe has fully left the screen

export default function PageTransitionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { whoosh } = useSound();
  const pathname = usePathname();

  const [transitioning, setTransitioning] = useState(false);
  const [runKey, setRunKey] = useState(0); // Restarts the CSS animation
  const timeouts = useRef<ReturnType<typeof setTimeout>[]>([]);
  const busy = useRef(false);

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    const pending = timeouts.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  const navigate = useCallback(
    (href: string) => {
      if (busy.current) return;

      // Already here: just glide back to the top instead of replaying the full wipe.
      if (href === pathname) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      whoosh(true);

      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced) {
        router.push(href);
        return;
      }

      busy.current = true;
      setTransitioning(true);
      setRunKey((prev) => prev + 1);
      router.prefetch(href);

      timeouts.current.push(
        setTimeout(() => router.push(href), PUSH_AT),
        setTimeout(() => {
          busy.current = false;
          setTransitioning(false);
        }, END_AT)
      );
    },
    [pathname, router, whoosh]
  );

  const linkClick = useCallback(
    (href: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      navigate(href);
    },
    [navigate]
  );

  const value = useMemo(() => ({ navigate, linkClick, transitioning }), [navigate, linkClick, transitioning]);

  return (
    <TransitionContext.Provider value={value}>
      {children}

      <div className={`${styles.overlay} ${transitioning ? styles.run : ''}`} key={runKey} aria-hidden="true">
        <div className={`${styles.layer} ${styles.black}`} />
        <div className={`${styles.layer} ${styles.red}`} />
      </div>
    </TransitionContext.Provider>
  );
}
