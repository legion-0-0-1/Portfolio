'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { useMenu } from './MenuProvider';
import { usePageTransition } from './PageTransition';
import { CONTACT_LINKS, NAV_ITEMS } from '@/lib/constants';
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
        // The Close button comes before the menu in the page, so every step is moved by hand
        e.preventDefault();
        const current = focusable.indexOf(document.activeElement as HTMLElement);
        const next = e.shiftKey ? (current <= 0 ? focusable.length : current) - 1 : (current + 1) % focusable.length;
        focusable[next].focus();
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

      <ul className={styles.contact}>
        {CONTACT_LINKS.map((link) => (
          <li key={link.label}>
            <a
              href={link.href}
              className={styles.contactLink}
              {...(link.type === 'url' && { target: '_blank', rel: 'noopener noreferrer' })}
            >
              {link.type === 'mailto' ? link.display : link.label}
              {link.type === 'url' && (
                <>
                  {' '}
                  <span aria-hidden="true">↗</span>
                  <span className={styles.srOnly}> (opens in a new tab)</span>
                </>
              )}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
