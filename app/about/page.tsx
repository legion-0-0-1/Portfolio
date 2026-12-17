import type { Metadata } from 'next';
import PageShell from '@/components/chrome/PageShell';
import PageCta from '@/components/chrome/PageCta';
import { pageMetadata } from '@/lib/site';
import Timeline from '@/components/about/Timeline';
import SkillsGrid from '@/components/about/SkillsGrid';

export const metadata: Metadata = pageMetadata('About', 'About Dilpreet Singh — a web developer and Shopify developer from India. Experience, background and skills across Shopify, React, Next.js and interactive web.', '/about');

export default function About() {
  return (
    <PageShell
      eyebrow="CH.01 / THE DEVELOPER"
      title="I'm a developer who cares about the details."
      intro={
        <p>
          I&apos;m Dilpreet Singh, also known as Legion, an independent developer focused on building
          high-performance, interactive experiences for the modern web. With a background spanning custom Shopify architecture to complex React applications, I bridge
          the gap between design and engineering — obsessing over the micro-interactions and performance details that
          make digital products feel alive.
        </p>
      }
    >
      <Timeline />
      <SkillsGrid />
      <PageCta />
    </PageShell>
  );
}
