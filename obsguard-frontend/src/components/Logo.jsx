/* Logo ObsGuard — reconstruido como SVG inline desde ObsGuard_Logo_Mark.svg.
   Vectorial para que html.to.design lo importe editable en Figma. */

export function LogoMark({ size = 32, tone = 'light' }) {
  // tone 'light' = para fondos claros | 'dark' = para fondos navy
  const ring = tone === 'dark' ? '#4A90E2' : '#1565C0';
  const sweep = '#29B6F6';
  const center = tone === 'dark' ? '#FFFFFF' : '#0A1628';

  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" aria-hidden="true">
      <circle cx="50" cy="50" r="44" stroke={ring} strokeWidth="3" />
      <circle cx="50" cy="50" r="30" stroke={ring} strokeWidth="1.4" opacity="0.35" />
      <circle cx="50" cy="50" r="16" stroke={ring} strokeWidth="1.4" opacity="0.35" />
      <line x1="50" y1="6" x2="50" y2="94" stroke={ring} strokeWidth="1" opacity="0.18" />
      <line x1="6" y1="50" x2="94" y2="50" stroke={ring} strokeWidth="1" opacity="0.18" />
      <path d="M50,6 A44,44 0 0,0 81,19" stroke={sweep} strokeWidth="2" opacity="0.4" />
      <line x1="50" y1="50" x2="81" y2="19" stroke={sweep} strokeWidth="3.4" strokeLinecap="round" />
      <circle cx="73" cy="27" r="5" fill={sweep} />
      <circle cx="50" cy="50" r="4" fill={center} />
    </svg>
  );
}

export function Logo({ size = 30, tone = 'light', tagline = false }) {
  const guardColor = tone === 'dark' ? '#FFFFFF' : '#0A1628';

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <LogoMark size={size} tone={tone} />
      <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.05 }}>
        <div style={{ fontSize: size * 0.62, fontWeight: 700, letterSpacing: '-0.02em' }}>
          <span style={{ color: '#29B6F6' }}>Obs</span>
          <span style={{ color: guardColor }}>Guard</span>
        </div>
        {tagline && (
          <div
            style={{
              fontSize: size * 0.27,
              fontStyle: 'italic',
              color: tone === 'dark' ? '#A9BDD6' : '#4A5C78',
              letterSpacing: '0.01em',
              marginTop: 2,
            }}
          >
            See everything. Guard everything.
          </div>
        )}
      </div>
    </div>
  );
}
