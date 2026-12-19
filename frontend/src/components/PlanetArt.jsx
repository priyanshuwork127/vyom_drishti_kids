import './PlanetArt.css';

function PlanetTexturePattern({ planetId, visual }) {
  const { baseColor, bandColor, highlightColor } = visual;

  const renderTileContent = (offsetX) => {
    if (planetId === 'mercury') {
      return (
        <g transform={`translate(${offsetX}, 0)`}>
          <circle cx="22" cy="30" r="8" fill={bandColor} fillOpacity="0.55" />
          <circle cx="24" cy="29" r="5" fill={highlightColor} fillOpacity="0.22" />
          <circle cx="62" cy="58" r="11" fill={bandColor} fillOpacity="0.5" />
          <circle cx="80" cy="24" r="6" fill={bandColor} fillOpacity="0.45" />
          <circle cx="42" cy="74" r="7" fill={bandColor} fillOpacity="0.45" />
          <circle cx="14" cy="64" r="4" fill={highlightColor} fillOpacity="0.28" />
        </g>
      );
    }

    if (planetId === 'venus') {
      return (
        <g transform={`translate(${offsetX}, 0)`}>
          <path d="M0 24 Q25 16 50 24 T100 24 L100 36 Q75 28 50 36 T0 36 Z" fill={highlightColor} fillOpacity="0.42" />
          <path d="M0 48 Q25 58 50 48 T100 48 L100 62 Q75 72 50 62 T0 62 Z" fill={bandColor} fillOpacity="0.38" />
          <path d="M0 74 Q25 68 50 74 T100 74 L100 84 Q75 78 50 84 T0 84 Z" fill={highlightColor} fillOpacity="0.32" />
        </g>
      );
    }

    if (planetId === 'earth') {
      return (
        <g transform={`translate(${offsetX}, 0)`}>
          {/* Continents */}
          <path
            d="M14 26 C26 18, 40 24, 38 38 C36 48, 22 54, 16 44 C10 36, 8 30, 14 26 Z"
            fill="#4ade80"
          />
          <path
            d="M54 36 C68 28, 86 38, 82 56 C78 72, 62 76, 54 64 C48 54, 48 42, 54 36 Z"
            fill="#22c55e"
          />
          <path
            d="M22 66 C32 62, 42 70, 38 80 C30 86, 18 82, 22 66 Z"
            fill="#4ade80"
          />
          {/* Clouds */}
          <rect x="8" y="16" width="28" height="6" rx="3" fill="#ffffff" fillOpacity="0.65" />
          <rect x="52" y="22" width="32" height="5" rx="2.5" fill="#ffffff" fillOpacity="0.58" />
          <rect x="34" y="54" width="26" height="5.5" rx="2.75" fill="#ffffff" fillOpacity="0.6" />
        </g>
      );
    }

    if (planetId === 'mars') {
      return (
        <g transform={`translate(${offsetX}, 0)`}>
          <ellipse cx="50" cy="6" rx="46" ry="7" fill="#f8fafc" fillOpacity="0.82" />
          <path d="M10 42 Q35 34 60 44 T92 40" stroke={bandColor} strokeWidth="6" strokeLinecap="round" strokeOpacity="0.55" />
          <circle cx="28" cy="64" r="9" fill={bandColor} fillOpacity="0.48" />
          <circle cx="74" cy="28" r="6" fill={highlightColor} fillOpacity="0.28" />
          <circle cx="64" cy="72" r="7" fill={bandColor} fillOpacity="0.42" />
        </g>
      );
    }

    if (planetId === 'jupiter') {
      return (
        <g transform={`translate(${offsetX}, 0)`}>
          <rect x="0" y="14" width="100" height="10" fill={highlightColor} fillOpacity="0.55" />
          <rect x="0" y="28" width="100" height="12" fill={bandColor} fillOpacity="0.62" />
          <rect x="0" y="45" width="100" height="9" fill={highlightColor} fillOpacity="0.5" />
          <rect x="0" y="60" width="100" height="11" fill={bandColor} fillOpacity="0.55" />
          <rect x="0" y="77" width="100" height="8" fill={highlightColor} fillOpacity="0.4" />
          {/* Great Red Spot */}
          <ellipse cx="56" cy="63" rx="13" ry="7.5" fill="#ea580c" stroke="#fed7aa" strokeWidth="1.5" />
        </g>
      );
    }

    if (planetId === 'saturn') {
      return (
        <g transform={`translate(${offsetX}, 0)`}>
          <rect x="0" y="18" width="100" height="9" fill={highlightColor} fillOpacity="0.52" />
          <rect x="0" y="34" width="100" height="10" fill={bandColor} fillOpacity="0.42" />
          <rect x="0" y="52" width="100" height="8" fill={highlightColor} fillOpacity="0.48" />
          <rect x="0" y="68" width="100" height="10" fill={bandColor} fillOpacity="0.38" />
        </g>
      );
    }

    if (planetId === 'uranus') {
      return (
        <g transform={`translate(${offsetX}, 0)`}>
          <rect x="0" y="22" width="100" height="10" fill={highlightColor} fillOpacity="0.34" />
          <rect x="0" y="48" width="100" height="12" fill={bandColor} fillOpacity="0.3" />
          <rect x="0" y="72" width="100" height="8" fill={highlightColor} fillOpacity="0.28" />
        </g>
      );
    }

    if (visual.isCustom || String(planetId).startsWith('custom-')) {
      return (
        <g transform={`translate(${offsetX}, 0)`}>
          <path
            d="M0 24 Q25 16 50 24 T100 24 L100 35 Q75 27 50 35 T0 35 Z"
            fill={highlightColor}
            fillOpacity="0.42"
          />
          <path
            d="M0 54 Q25 63 50 54 T100 54 L100 68 Q75 76 50 68 T0 68 Z"
            fill={bandColor}
            fillOpacity="0.45"
          />
          <circle cx="28" cy="40" r="6" fill={highlightColor} fillOpacity="0.32" />
          <circle cx="72" cy="76" r="7" fill={bandColor} fillOpacity="0.38" />
        </g>
      );
    }

    return (
      <g transform={`translate(${offsetX}, 0)`}>
        <rect x="0" y="20" width="100" height="9" fill={highlightColor} fillOpacity="0.32" />
        <rect x="0" y="42" width="100" height="11" fill={bandColor} fillOpacity="0.45" />
        <ellipse cx="44" cy="58" rx="11" ry="6" fill="#1e3a8a" stroke="#93c5fd" strokeWidth="1.2" />
        <rect x="64" y="34" width="22" height="4" rx="2" fill="#e0f2fe" fillOpacity="0.65" />
        <rect x="12" y="74" width="28" height="4" rx="2" fill="#e0f2fe" fillOpacity="0.52" />
      </g>
    );
  };

  return (
    <svg
      viewBox="0 0 200 100"
      preserveAspectRatio="none"
      className="planet-surface-svg"
      aria-hidden="true"
    >
      <rect x="0" y="0" width="200" height="100" fill={baseColor} />
      {renderTileContent(0)}
      {renderTileContent(100)}
    </svg>
  );
}

export function PlanetSphere({
  planet,
  size,
  surfaceRef,
  showRings = true,
  className = '',
}) {
  const { id, visual } = planet;
  const sphereSize = size ?? visual.illustrativeSizePx;
  const hasRings = showRings && visual.hasRings;
  const ringWidth = Math.round(sphereSize * 1.72);
  const ringHeight = Math.round(sphereSize * 0.62);
  const ringTilt = id === 'uranus' ? -72 : -18;

  return (
    <div
      className={`planet-art-root ${className}`}
      style={{
        width: hasRings ? ringWidth : sphereSize,
        height: hasRings && id === 'uranus' ? ringWidth * 0.88 : sphereSize,
      }}
    >
      {hasRings && (
        <svg
          width={ringWidth}
          height={ringHeight}
          viewBox="0 0 220 80"
          fill="none"
          className="planet-ring-back"
          style={{
            transform: `translate(-50%, -50%) rotate(${ringTilt}deg)`,
          }}
          aria-hidden="true"
        >
          <ellipse
            cx="110"
            cy="40"
            rx="102"
            ry="24"
            stroke={visual.ringColor || '#fde68a'}
            strokeWidth={id === 'uranus' ? 4 : 11}
            strokeOpacity={id === 'uranus' ? 0.52 : 0.45}
          />
        </svg>
      )}

      <div
        className="planet-sphere-wrap"
        style={{
          width: sphereSize,
          height: sphereSize,
          boxShadow: `0 0 ${Math.round(sphereSize * 0.24)}px ${visual.glowColor}, inset -18px -16px 32px rgba(5, 8, 28, 0.65), inset 10px 10px 22px rgba(255, 255, 255, 0.25)`,
        }}
      >
        <div
          ref={surfaceRef}
          className="planet-surface-strip"
          style={{ width: '200%', height: '100%' }}
        >
          <PlanetTexturePattern planetId={id} visual={visual} />
        </div>
        <div className="planet-sphere-shading" />
      </div>

      {hasRings && (
        <svg
          width={ringWidth}
          height={ringHeight}
          viewBox="0 0 220 80"
          fill="none"
          className="planet-ring-front"
          style={{
            transform: `translate(-50%, -50%) rotate(${ringTilt}deg)`,
          }}
          aria-hidden="true"
        >
          <path
            d="M8 40 C26 66, 194 66, 212 40"
            stroke={visual.ringColor || '#fde68a'}
            strokeWidth={id === 'uranus' ? 4 : 11}
            strokeLinecap="round"
            strokeOpacity={id === 'uranus' ? 0.8 : 0.9}
          />
          {id === 'saturn' && (
            <path
              d="M22 44 C48 64, 172 64, 198 44"
              stroke={visual.ringAccentColor || '#38bdf8'}
              strokeWidth="3"
              strokeLinecap="round"
              strokeOpacity="0.6"
            />
          )}
        </svg>
      )}
    </div>
  );
}
