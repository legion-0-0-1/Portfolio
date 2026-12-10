'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { NAV_ITEMS } from '@/lib/constants';
import { usePageTransition } from '@/components/system/PageTransition';
import { useMenu } from '@/components/system/MenuProvider';
import styles from './chrome.module.css';

export default function Header() {
  const pathname = usePathname();
  const { linkClick } = usePageTransition();
  const { isOpen, toggleMenu } = useMenu();

  return (
    <header className={`${styles.header} ${isOpen ? styles.headerMenuOpen : ''}`}>
      <Link href="/" className={styles.wordmark} onClick={linkClick('/')} aria-label="Dilpreet Singh — home">
        Dilpreet Singh
        <span className={styles.wordmarkDot} aria-hidden="true"></span>
      </Link>

      <nav className={styles.nav} aria-label="Main">
        {NAV_ITEMS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            onClick={linkClick(item.href)}
            className={`${styles.navLink} ${pathname === item.href ? styles.navLinkActive : ''}`}
            aria-current={pathname === item.href ? 'page' : undefined}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <button
        type="button"
        className={`${styles.menuTrigger} ${isOpen ? styles.isOpen : ''}`}
        onClick={toggleMenu}
        aria-label={isOpen ? 'Close menu' : 'Open menu'}
        aria-expanded={isOpen}
        aria-controls="site-menu"
      >
        <span className={styles.triggerText} aria-hidden="true">
          <span className={styles.menuLabel}>Menu</span>
          <span className={styles.closeLabel}>Close</span>
        </span>
        <span className={styles.iconBars} aria-hidden="true">
          <span></span>
          <span></span>
        </span>
      </button>
    </header>
  );
}
