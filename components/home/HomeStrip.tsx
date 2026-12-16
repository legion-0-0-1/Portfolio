'use client';

import Link from 'next/link';
import { usePageTransition } from '@/components/system/PageTransition';
import Reveal from '@/components/system/Reveal';
import type { ShapeName } from '@/lib/asciiShapes';
import AsciiMorph from './AsciiMorph';
import styles from './HomeStrip.module.css';

type Card = {
  href: string;
  num: string;
  title: string;
  desc: string;
  cta: string;
  /** The pictures this card cycles through (drawn in lib/asciiShapes.ts) */
  shapes: ShapeName[];
  featured?: boolean;
};

const CARDS: Card[] = [
  {
    href: '/work',
    num: '01',
    title: 'Selected Work',
    desc: 'Projects I’ve designed and built, from tools to storefronts.',
    cta: 'View projects',
    shapes: ['website', 'phone', 'shop'],
    featured: true,
  },
  { href: '/about', num: '02', title: 'About', desc: 'My background, experience, and the skills I bring.', cta: 'Meet me', shapes: ['person', 'bulb', 'smile'] },
  { href: '/services', num: '03', title: 'Services', desc: 'How I can help — Shopify, web apps, motion and performance.', cta: 'See services', shapes: ['bag', 'bolt', 'gear'] },
  { href: '/contact', num: '04', title: 'Contact', desc: 'Have a project in mind? Let’s talk about it.', cta: 'Start a project', shapes: ['envelope', 'chat', 'plane'] },
];

export default function HomeStrip() {
  const { linkClick } = usePageTransition();

  return (
    <section className={styles.strip} aria-labelledby="explore-heading">
      <Reveal className={styles.head}>
        <p className={styles.eyebrow}>
          <span className={styles.eyebrowDot} aria-hidden="true" />
          Explore
        </p>
        <h2 id="explore-heading" className={styles.heading}>
          Pick a door, <span className={styles.headingMuted}>any door.</span>
        </h2>
      </Reveal>

      <div className={styles.grid}>
        {CARDS.map((card, index) => (
          <Reveal key={card.href} delay={index * 80}>
            <Link
              href={card.href}
              onClick={linkClick(card.href)}
              className={`${styles.card} ${card.featured ? styles.featured : ''}`}
              style={{ '--i': index } as React.CSSProperties}
            >
              <span className={styles.index}>
                {card.num}
                {card.featured && <span className={styles.badge}>Featured</span>}
              </span>

              <AsciiMorph shapes={card.shapes} index={index} />

              <span className={styles.spacer} />
              <h3 className={styles.title}>{card.title}</h3>
              <p className={styles.desc}>{card.desc}</p>
              <span className={styles.cta}>
                {card.cta} <span className={styles.ctaArrow} aria-hidden="true">→</span>
              </span>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
