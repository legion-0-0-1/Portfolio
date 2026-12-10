'use client';

import Link from 'next/link';
import { usePageTransition } from '@/components/system/PageTransition';
import Reveal from '@/components/system/Reveal';
import styles from './HomeStrip.module.css';

const CARDS = [
  { href: '/work', num: '01', title: 'Selected Work', desc: 'Projects I’ve designed and built, from tools to storefronts.' },
  { href: '/about', num: '02', title: 'About', desc: 'My background, experience, and the skills I bring.' },
  { href: '/services', num: '03', title: 'Services', desc: 'How I can help — Shopify, web apps, motion and performance.' },
  { href: '/contact', num: '04', title: 'Contact', desc: 'Have a project in mind? Let’s talk about it.' },
];

export default function HomeStrip() {
  const { linkClick } = usePageTransition();

  return (
    <section className={styles.strip} aria-label="Explore">
      <div className={styles.grid}>
        {CARDS.map((card, index) => (
          <Reveal key={card.href} delay={index * 80}>
            <Link href={card.href} onClick={linkClick(card.href)} className={styles.card}>
              <span className={styles.index}>{card.num}</span>
              <h2 className={styles.title}>{card.title}</h2>
              <p className={styles.desc}>{card.desc}</p>
              <span className={styles.arrow} aria-hidden="true">
                ↗
              </span>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
