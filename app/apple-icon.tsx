import { ImageResponse } from 'next/og';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#050505',
          color: '#F2F0EB',
          fontSize: 92,
          fontWeight: 700,
          letterSpacing: -6,
        }}
      >
        DS
        <div style={{ width: 22, height: 22, borderRadius: 22, background: '#DC2626', marginLeft: 6, marginTop: 40 }} />
      </div>
    ),
    size
  );
}
