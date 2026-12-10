'use client';

import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { NAV_ITEMS } from '@/lib/constants';
import styles from './chrome.module.css';

export default function HudCorners() {
  const pathname = usePathname();
  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const [time, setTime] = useState('');

  const currentView = NAV_ITEMS.find((item) => item.href === pathname);

  // Mouse coordinates, batched to one update per animation frame (always the latest position)
  useEffect(() => {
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
  }, []);

  // Live clock
  useEffect(() => {
    const updateTime = () => setTime(new Date().toLocaleTimeString('en-GB', { hour12: false }));
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div aria-hidden="true">
      <div className={`${styles.corner} ${styles.topLeft}`}>SYS.V1.0</div>
      <div className={`${styles.corner} ${styles.topRight}`}>
        {currentView ? `${currentView.num} — ${currentView.label.toUpperCase()}` : '404 — LOST'}
      </div>
      <div className={`${styles.corner} ${styles.bottomLeft}`}>
        X:{String(Math.round(coords.x)).padStart(4, '0')} Y:{String(Math.round(coords.y)).padStart(4, '0')}
      </div>
      <div className={`${styles.corner} ${styles.bottomRight}`}>{time}</div>
    </div>
  );
}
