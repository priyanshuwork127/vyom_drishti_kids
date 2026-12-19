export default function SpaceCoverIllustration({
  imageUrl,
  theme = 'cyan',
  alt = 'Space illustration',
  height = '100%',
}) {
  if (imageUrl) {
    return (
      <img
        src={imageUrl}
        alt={alt}
        className="learn-cover-img"
        style={{ height }}
      />
    );
  }

  const palettes = {
    amber: { bg1: '#451a03', bg2: '#7c2d12', accent: '#fde047', orb: '#fb923c' },
    cyan: { bg1: '#082f49', bg2: '#1e1b4b', accent: '#67e8f9', orb: '#38bdf8' },
    coral: { bg1: '#4c0519', bg2: '#311042', accent: '#fda4af', orb: '#fb7185' },
    mint: { bg1: '#064e3b', bg2: '#172554', accent: '#5eead4', orb: '#2dd4bf' },
    purple: { bg1: '#2e1065', bg2: '#0f172a', accent: '#e9d5ff', orb: '#a855f7' },
  };
  const p = palettes[theme] || palettes.cyan;

  return (
    <svg
      viewBox="0 0 360 160"
      width="100%"
      height={height}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`cov-${theme}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={p.bg1} />
          <stop offset="100%" stopColor={p.bg2} />
        </linearGradient>
      </defs>
      <rect width="360" height="160" fill={`url(#cov-${theme})`} />
      <circle cx="54" cy="36" r="2.2" fill="#fde047" opacity="0.85" />
      <circle cx="132" cy="24" r="1.8" fill="#ffffff" opacity="0.7" />
      <circle cx="290" cy="34" r="2.4" fill={p.accent} opacity="0.85" />
      <circle cx="318" cy="118" r="2" fill="#fde047" opacity="0.8" />
      <circle cx="88" cy="126" r="1.8" fill={p.accent} opacity="0.7" />
      <ellipse
        cx="188"
        cy="82"
        rx="82"
        ry="24"
        transform="rotate(-16 188 82)"
        fill="none"
        stroke={p.accent}
        strokeOpacity="0.45"
        strokeWidth="4"
      />
      <circle cx="188" cy="82" r="36" fill={p.orb} />
      <circle cx="176" cy="70" r="10" fill="#ffffff" fillOpacity="0.22" />
      <path
        d="M112 96 C150 112, 232 92, 266 64"
        fill="none"
        stroke="#fde047"
        strokeWidth="4"
        strokeLinecap="round"
        strokeOpacity="0.75"
      />
    </svg>
  );
}

