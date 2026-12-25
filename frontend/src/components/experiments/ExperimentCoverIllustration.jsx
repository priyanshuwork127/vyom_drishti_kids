const CATEGORY_DEFAULT_IMAGES = {
  'satellite-experiments': '/assets/card-satellite-lab.jpg',
  'rocket-experiments': '/assets/card-rocket-builder.jpg',
  'solar-system-experiments': '/assets/card-solar-playground.jpg',
};

export default function ExperimentCoverIllustration({
  categoryId,
  coverImageUrl,
  title = 'Space Experiment',
}) {
  const imageSrc = coverImageUrl || CATEGORY_DEFAULT_IMAGES[categoryId];
  if (imageSrc) {
    return (
      <img
        src={imageSrc}
        alt={title}
        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
      />
    );
  }

  const palette =
    categoryId === 'planet-experiments'
      ? { bg1: '#1e1b4b', bg2: '#78350f', main: '#fbbf24', ring: '#fde047', accent: '#38bdf8' }
      : categoryId === 'satellite-experiments'
        ? { bg1: '#0f172a', bg2: '#0c4a6e', main: '#38bdf8', ring: '#a5f3fc', accent: '#facc15' }
        : categoryId === 'rocket-experiments'
          ? { bg1: '#0f172a', bg2: '#064e3b', main: '#34d399', ring: '#fb923c', accent: '#fde047' }
          : { bg1: '#1e1b4b', bg2: '#4c1d95', main: '#c084fc', ring: '#22d3ee', accent: '#fde047' };

  return (
    <svg
      viewBox="0 0 320 160"
      style={{ width: '100%', height: '100%', display: 'block' }}
      role="img"
      aria-label={`${title} space illustration`}
    >
      <defs>
        <linearGradient id={`expBg-${categoryId}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={palette.bg1} />
          <stop offset="100%" stopColor={palette.bg2} />
        </linearGradient>
      </defs>
      <rect width="320" height="160" fill={`url(#expBg-${categoryId})`} />
      <circle cx="42" cy="34" r="2" fill="#fde047" opacity="0.85" />
      <circle cx="276" cy="28" r="2.2" fill="#a5f3fc" opacity="0.8" />
      <circle cx="250" cy="126" r="1.8" fill="#ffffff" opacity="0.7" />
      <circle cx="72" cy="124" r="2.2" fill="#c084fc" opacity="0.75" />

      {categoryId === 'planet-experiments' && (
        <g>
          <ellipse
            cx="160"
            cy="84"
            rx="66"
            ry="18"
            transform="rotate(-14 160 84)"
            fill="none"
            stroke={palette.ring}
            strokeWidth="4"
            opacity="0.7"
          />
          <circle cx="160" cy="84" r="34" fill={palette.main} />
          <circle cx="148" cy="74" r="8" fill="#fef3c7" opacity="0.45" />
        </g>
      )}

      {categoryId === 'satellite-experiments' && (
        <g>
          <circle cx="160" cy="86" r="30" fill="#0284c7" />
          <ellipse
            cx="160"
            cy="86"
            rx="78"
            ry="28"
            transform="rotate(-16 160 86)"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="2.2"
            strokeDasharray="5 5"
          />
          <rect x="208" y="54" width="22" height="10" rx="2" fill="#facc15" />
          <rect x="198" y="56" width="8" height="6" rx="1" fill="#93c5fd" />
          <rect x="232" y="56" width="8" height="6" rx="1" fill="#93c5fd" />
        </g>
      )}

      {categoryId === 'rocket-experiments' && (
        <g>
          <ellipse cx="160" cy="126" rx="16" ry="22" fill="#fb923c" opacity="0.8" />
          <path d="M160 28 C178 52 178 86 174 108 L146 108 C142 86 142 52 160 28 Z" fill="#e2e8f0" />
          <path d="M146 92 L132 114 L148 108 Z" fill="#34d399" />
          <path d="M174 92 L188 114 L172 108 Z" fill="#34d399" />
          <circle cx="160" cy="68" r="9" fill="#38bdf8" stroke="#0f172a" strokeWidth="2.5" />
        </g>
      )}

      {categoryId === 'solar-system-experiments' && (
        <g>
          <circle cx="160" cy="80" r="18" fill="#facc15" />
          <circle cx="160" cy="80" r="38" fill="none" stroke="rgba(165,243,252,0.35)" strokeWidth="1.5" />
          <circle cx="160" cy="80" r="64" fill="none" stroke="rgba(192,132,252,0.35)" strokeWidth="1.5" />
          <circle cx="198" cy="80" r="6" fill="#38bdf8" />
          <circle cx="110" cy="40" r="8" fill="#c084fc" />
          <circle cx="216" cy="108" r="5" fill="#fb923c" />
        </g>
      )}
    </svg>
  );
}

