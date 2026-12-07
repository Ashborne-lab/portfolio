import { ImageResponse } from 'next/og';
import { profile } from '@/content/site';

export const dynamic = 'force-static';
export const alt = `${profile.name} — ${profile.headline}`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OG() {
  const dots = Array.from({ length: 90 }, (_, i) => ({
    x: 700 + Math.cos(i * 2.39996) * (40 + (i % 30) * 9),
    y: 315 + Math.sin(i * 2.39996) * (30 + (i % 30) * 7),
    hot: i % 17 === 0,
  }));
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: '#08090b', color: '#e9e6df', position: 'relative', padding: 72, flexDirection: 'column', justifyContent: 'space-between' }}>
        {dots.map((d, i) => (
          <div key={i} style={{ position: 'absolute', left: d.x + 120, top: d.y, width: d.hot ? 10 : 5, height: d.hot ? 10 : 5, borderRadius: 10, background: d.hot ? '#ffb454' : '#9aa7b8', opacity: d.hot ? 1 : 0.5 }} />
        ))}
        <div style={{ fontSize: 22, letterSpacing: 4, color: '#9aa7b8', display: 'flex' }}>{profile.positioning.join('  ·  ').toUpperCase()}</div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 84, fontWeight: 600, lineHeight: 1, letterSpacing: -3, maxWidth: 820 }}>{profile.headline}</div>
          <div style={{ fontSize: 34, marginTop: 28, color: '#ffb454' }}>{profile.name}</div>
        </div>
      </div>
    ),
    size,
  );
}
