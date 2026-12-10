import { ImageResponse } from 'next/og';

export const size = { width: 64, height: 64 };
export const contentType = 'image/png';

/** Favicon: "DS" monogram with the crimson dot, on the site's void black. */
export default function Icon() {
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
          borderRadius: 12,
          color: '#F2F0EB',
          fontSize: 34,
          fontWeight: 700,
          letterSpacing: -2,
        }}
      >
        DS
        <div style={{ width: 9, height: 9, borderRadius: 9, background: '#DC2626', marginLeft: 2, marginTop: 14 }} />
      </div>
    ),
    size
  );
}
