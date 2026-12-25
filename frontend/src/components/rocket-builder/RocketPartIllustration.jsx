export default function RocketPartIllustration({ part, accentColor = '#fb923c', size = 46 }) {
  if (!part) return null;

  if (part.slot === 'nose') {
    return (
      <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true">
        {part.id === 'nose-aerodynamic' ? (
          <path d="M32 6 L48 54 L16 54 Z" fill="#e2e8f0" stroke="#38bdf8" strokeWidth="2.5" />
        ) : part.id === 'nose-rounded' ? (
          <path d="M16 54 C16 20 22 10 32 10 C42 10 48 20 48 54 Z" fill={accentColor} stroke="#f8fafc" strokeWidth="2.5" />
        ) : (
          <path d="M32 8 C42 22 46 38 48 54 L16 54 C18 38 22 22 32 8 Z" fill="#f8fafc" stroke="#94a3b8" strokeWidth="2.2" />
        )}
        <rect x="18" y="44" width="28" height="6" rx="2" fill={accentColor} />
      </svg>
    );
  }

  if (part.slot === 'body') {
    const w = part.id === 'body-small' ? 22 : part.id === 'body-heavy' ? 36 : 28;
    const x = (64 - w) / 2;
    return (
      <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true">
        <rect x={x} y="10" width={w} height="44" rx="5" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="2.2" />
        <rect x={x + 4} y="18" width={w - 8} height="12" rx="3" fill={accentColor} />
        <rect x={x + 4} y="38" width={w - 8} height="6" rx="2" fill="#38bdf8" />
      </svg>
    );
  }

  if (part.slot === 'engine') {
    const spread = part.id === 'engine-heavy' ? 16 : part.id === 'engine-medium' ? 13 : 10;
    return (
      <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true">
        <ellipse cx="32" cy="48" rx={spread} ry="10" fill="#ffc857" opacity="0.7" />
        <path
          d={`M${32 - spread * 0.65} 14 L${32 + spread * 0.65} 14 L${32 + spread} 38 L${32 - spread} 38 Z`}
          fill="#475569"
          stroke="#cbd5e1"
          strokeWidth="2.2"
        />
        <ellipse cx="32" cy="44" rx={spread * 0.6} ry="8" fill="#fb923c" />
      </svg>
    );
  }

  if (part.slot === 'fuelTank') {
    const w = part.id === 'fuel-small' ? 22 : part.id === 'fuel-large' ? 36 : 28;
    const x = (64 - w) / 2;
    return (
      <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true">
        <rect x={x} y="12" width={w} height="40" rx="8" fill="#bae6fd" stroke="#38bdf8" strokeWidth="2.4" />
        <rect x={x + 4} y="22" width={w - 8} height="16" rx="4" fill="#0284c7" />
        <circle cx="32" cy="30" r="4" fill="#ffc857" />
      </svg>
    );
  }

  if (part.slot === 'booster') {
    return (
      <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true">
        <path d="M32 8 L40 22 L40 48 L24 48 L24 22 Z" fill="#f8fafc" stroke="#94a3b8" strokeWidth="2" />
        <rect x="26" y="26" width="12" height="8" rx="2" fill="#fb923c" />
        <ellipse cx="32" cy="54" rx="7" ry="6" fill="#ffc857" />
      </svg>
    );
  }

  if (part.slot === 'fins') {
    return (
      <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true">
        <path d="M24 20 L10 48 L24 44 Z" fill="#fb923c" stroke="#fde047" strokeWidth="1.8" />
        <path d="M40 20 L54 48 L40 44 Z" fill="#fb923c" stroke="#fde047" strokeWidth="1.8" />
        <rect x="24" y="16" width="16" height="32" rx="4" fill="#334155" />
      </svg>
    );
  }

  // Payload
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true">
      <rect x="22" y="18" width="20" height="28" rx="6" fill="#7865f8" stroke="#c084fc" strokeWidth="2.2" />
      <circle cx="32" cy="32" r="7" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="2" />
    </svg>
  );
}

