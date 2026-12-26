import { ImageResponse } from 'next/og';

export const alt = 'gh-profile - GitHub Profile README Generator';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: 96,
        color: '#f8fafc',
        backgroundImage: 'linear-gradient(135deg, #020617, #1e293b)',
      }}
    >
      {/* The same drawing as icon.svg, without the space around it. */}
      <svg width="120" height="120" viewBox="7 6 18 18">
        <circle cx="16" cy="11" r="5" fill="#38bdf8" />
        <path d="M7 24a9 6 0 0 1 18 0z" fill="#38bdf8" />
      </svg>
      <div style={{ marginTop: 24, fontSize: 104 }}>gh-profile</div>
      <div style={{ marginTop: 16, fontSize: 48, color: '#94a3b8' }}>
        GitHub Profile README Generator
      </div>
    </div>,
    size,
  );
}
