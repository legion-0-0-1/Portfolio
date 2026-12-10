import { ImageResponse } from 'next/og';
import { SITE } from '@/lib/site';

export const alt = `${SITE.name} — Web Developer & Shopify Developer`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/** Social share card (LinkedIn, X, WhatsApp, Slack…) in the site's HUD style. */
export default function OpengraphImage() {
  const ring = '.,-~:;=!*#$@';
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: '#050505',
          color: '#F2F0EB',
          padding: '64px 72px',
          position: 'relative',
        }}
      >
        {/* glow */}
        <div
          style={{
            position: 'absolute',
            right: -120,
            top: 40,
            width: 620,
            height: 620,
            borderRadius: 620,
            background: 'radial-gradient(circle, rgba(220,38,38,0.35) 0%, rgba(220,38,38,0) 65%)',
          }}
        />
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 24, color: '#9a9a9a', letterSpacing: 2 }}>
          <div style={{ width: 12, height: 12, borderRadius: 12, background: '#DC2626' }} />
          INDEPENDENT DEVELOPER · {SITE.location.toUpperCase()}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 112, fontWeight: 700, letterSpacing: -4, lineHeight: 1 }}>DILPREET SINGH</div>
          <div style={{ fontSize: 40, color: '#b4b4b4', marginTop: 24 }}>Web developer · Shopify · React · Next.js</div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', fontSize: 22, color: '#6f6f6f' }}>
          <div style={{ display: 'flex', color: '#DC2626', fontSize: 28, letterSpacing: 6 }}>{ring}</div>
          <div style={{ display: 'flex' }}>SYS.V1.0</div>
        </div>
      </div>
    ),
    size
  );
}
