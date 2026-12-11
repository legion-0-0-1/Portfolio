'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePageTransition } from '@/components/system/PageTransition';
import Reveal from '@/components/system/Reveal';
import styles from './HomeStrip.module.css';

type Card = {
  href: string;
  num: string;
  title: string;
  desc: string;
  cta: string;
  thumb?: { src: string; alt: string };
};

const CARDS: Card[] = [
  {
    href: '/work',
    num: '01',
    title: 'Selected Work',
    desc: 'Projects I’ve designed and built, from tools to storefronts.',
    cta: 'View projects',
    thumb: { src: '/work/section-forge.png', alt: 'Preview of Section Forge, a visual section builder' },
  },
  { href: '/about', num: '02', title: 'About', desc: 'My background, experience, and the skills I bring.', cta: 'Meet me' },
  { href: '/services', num: '03', title: 'Services', desc: 'How I can help — Shopify, web apps, motion and performance.', cta: 'See services' },
  { href: '/contact', num: '04', title: 'Contact', desc: 'Have a project in mind? Let’s talk about it.', cta: 'Start a project' },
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
              className={`${styles.card} ${card.thumb ? styles.featured : ''}`}
              style={{ '--i': index } as React.CSSProperties}
            >
              <span className={styles.index}>
                {card.num}
                {card.thumb && <span className={styles.badge}>Featured</span>}
              </span>

              {card.thumb && (
                <span className={styles.thumb}>
                  <Image src={card.thumb.src} alt={card.thumb.alt} width={2160} height={1350} sizes="(min-width: 1200px) 22vw, (min-width: 640px) 45vw, 90vw" className={styles.thumbImg} />
                </span>
              )}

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
