'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { useMenu } from './MenuProvider';
import { usePageTransition } from './PageTransition';
import { NAV_ITEMS } from '@/lib/constants';
import { usePathname } from 'next/navigation';
import styles from './MenuOverlay.module.css';

export default function MenuOverlay() {
  const { isOpen, closeMenu } = useMenu();
  const { navigate } = usePageTransition();
  const pathname = usePathname();
  const overlayRef = useRef<HTMLDivElement>(null);

  // Keyboard handling, focus, scroll lock while open
  useEffect(() => {
    if (!isOpen) return;

    const trigger = document.querySelector<HTMLElement>('[aria-controls="site-menu"]');

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeMenu();
        trigger?.focus();
        return;
      }

      // Focus trap: the menu links plus the Close button in the header
      if (e.key === 'Tab' && overlayRef.current) {
        const focusable = [
          ...overlayRef.current.querySelectorAll<HTMLElement>('a[href]'),
          ...(trigger ? [trigger] : []),
        ];
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    // The trigger is hidden on wide screens — close the menu if the viewport grows past it
    const mq = window.matchMedia('(min-width: 900px)');
    const handleMq = () => mq.matches && closeMenu();
    mq.addEventListener('change', handleMq);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    window.addEventListener('keydown', handleKeyDown);
    const focusTimer = setTimeout(() => overlayRef.current?.querySelector('a')?.focus(), 100);

    return () => {
      clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      mq.removeEventListener('change', handleMq);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, closeMenu]);

  return (
    <div
      id="site-menu"
      ref={overlayRef}
      className={`${styles.overlay} ${isOpen ? styles.isOpen : ''}`}
      aria-hidden={!isOpen}
      inert={!isOpen}
    >
      <nav className={styles.nav} aria-label="Menu">
        {NAV_ITEMS.map((item, i) => {
          const isActive = pathname === item.href;
          return (
            <div key={item.href} className={styles.linkWrapper}>
              <Link
                href={item.href}
                className={`${styles.link} ${isActive ? styles.isActive : ''}`}
                style={{ '--i': i } as React.CSSProperties}
                aria-current={isActive ? 'page' : undefined}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                  e.preventDefault();
                  closeMenu();
                  navigate(item.href);
                }}
              >
                <span className={styles.num}>{item.num}</span>
                <span className={styles.linkText}>{item.label}</span>
              </Link>
            </div>
          );
        })}
      </nav>
    </div>
  );
}
