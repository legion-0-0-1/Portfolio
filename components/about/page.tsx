'use client';

import Timeline from '@/components/about/Timeline';
import SkillsGrid from '@/components/about/SkillsGrid';
import { useReveal } from '@/lib/useReveal';

export default function About() {
  const headerRef = useReveal();
  const timelineRef = useReveal();
  const skillsRef = useReveal();

  return (
    <div style={{ padding: 'var(--pad)', paddingTop: 'calc(var(--header-h) + 60px)', maxWidth: 'var(--max)' }}>
      
      <div ref={headerRef as React.RefObject<HTMLDivElement>} className="reveal">
        <p style={{ fontFamily: 'var(--font-mono)', color: 'var(--crimson)', marginBottom: '16px' }}>
          CH.01 / THE DEVELOPER
        </p>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 5vw, 4rem)', textTransform: 'uppercase', lineHeight: 1.1 }}>
          I'm a developer who cares about the details.
        </h2>
        <p style={{ color: 'var(--muted)', marginTop: '24px', maxWidth: '60ch', lineHeight: 1.6 }}>
          [BLOCKED: Lead paragraph. Explain your approach to building for the web, your background, and what drives you.]
        </p>
      </div>

      <div ref={timelineRef as React.RefObject<HTMLDivElement>} className="reveal" style={{ transitionDelay: '100ms' }}>
        <Timeline />
      </div>

      <div ref={skillsRef as React.RefObject<HTMLDivElement>} className="reveal" style={{ transitionDelay: '200ms' }}>
        <SkillsGrid />
      </div>

    </div>
  );
}