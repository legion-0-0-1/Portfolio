'use client';

import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { NAV_ITEMS } from '@/lib/constants';
import styles from './chrome.module.css';

/** Scroll distance (px) after which the labels fade out */
const HIDE_AFTER = 40;

export default function HudCorners() {
  const pathname = usePathname();
  // The bottom labels need the hero's empty space; on the other pages they'd sit on top of the content
  const isHome = pathname === '/';
  const [scrolled, setScrolled] = useState(false);
  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const [time, setTime] = useState('');

  const currentView = NAV_ITEMS.find((item) => item.href === pathname);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > HIDE_AFTER);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [pathname]);

  // Mouse coordinates, batched to one update per animation frame (always the latest position)
  useEffect(() => {
    if (!isHome || scrolled) return;
    let frame = 0;
    let last = { x: 0, y: 0 };
    const handleMouseMove = (e: MouseEvent) => {
      last = { x: e.clientX, y: e.clientY };
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        setCoords(last);
      });
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [isHome, scrolled]);

  // Live clock
  useEffect(() => {
    if (!isHome) return;
    const updateTime = () => setTime(new Date().toLocaleTimeString('en-GB', { hour12: false }));
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, [isHome]);

  const corner = `${styles.corner} ${scrolled ? styles.cornerHidden : ''}`;

  return (
    <div aria-hidden="true">
      <div className={`${corner} ${styles.topLeft}`}>SYS.V1.0</div>
      <div className={`${corner} ${styles.topRight}`}>
        {currentView ? `${currentView.num} — ${currentView.label.toUpperCase()}` : '404 — LOST'}
      </div>
      {isHome && (
        <>
          <div className={`${corner} ${styles.bottomLeft}`}>
            X:{String(Math.round(coords.x)).padStart(4, '0')} Y:{String(Math.round(coords.y)).padStart(4, '0')}
          </div>
          <div className={`${corner} ${styles.bottomRight}`}>{time}</div>
        </>
      )}
    </div>
  );
}
