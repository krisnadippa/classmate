import { ImageResponse } from 'next/og';

export const alt = 'PondokDigital — Sistem Manajemen Pondok Pesantren Terintegrasi';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#0f172a',
          color: '#ffffff',
          padding: '64px',
        }}
      >
        {/* Top Brand */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '18px',
              backgroundColor: '#2563eb',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg
              width="36"
              height="36"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#ffffff"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" />
              <path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" />
              <path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2" />
              <path d="M10 6h4" />
              <path d="M10 10h4" />
              <path d="M10 14h4" />
              <path d="M10 18h4" />
            </svg>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '30px', fontWeight: 800, letterSpacing: '-0.02em' }}>
              PondokDigital
            </span>
            <span style={{ fontSize: '18px', color: '#94a3b8' }}>
              Platform Administrasi &amp; Layanan Pesantren
            </span>
          </div>
        </div>

        {/* Main Headline */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div
            style={{
              width: '88px',
              height: '6px',
              backgroundColor: '#2563eb',
              borderRadius: '4px',
            }}
          />
          <div
            style={{
              fontSize: '54px',
              fontWeight: 800,
              lineHeight: 1.15,
              letterSpacing: '-0.02em',
              maxWidth: '960px',
            }}
          >
            Sistem Manajemen Pondok Pesantren Terintegrasi
          </div>
          <div style={{ fontSize: '24px', color: '#cbd5e1', maxWidth: '900px' }}>
            Kartu Barcode Santri, Kantin POS Cashless, Syahriah Otomatis, Absensi, Jadwal Sambang, dan Portal Wali.
          </div>
        </div>

        {/* Feature Tags */}
        <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
          {[
            'Kartu Barcode',
            'Kantin POS',
            'Syahriah Otomatis',
            'Portal Wali',
            'Report Keuangan',
          ].map((label) => (
            <div
              key={label}
              style={{
                padding: '10px 20px',
                borderRadius: '12px',
                backgroundColor: '#1e293b',
                border: '1px solid #334155',
                fontSize: '18px',
                fontWeight: 600,
                color: '#e2e8f0',
              }}
            >
              {label}
            </div>
          ))}
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
