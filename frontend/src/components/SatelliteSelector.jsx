import { memo } from 'react';
import { Check } from 'lucide-react';
import './SatelliteSelector.css';

function SatelliteMiniSvg({ kind, accent }) {
  if (kind === 'weather') {
    return (
      <svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true">
        <rect x="6" y="18" width="12" height="10" rx="2" fill="#38bdf8" />
        <rect x="30" y="18" width="12" height="10" rx="2" fill="#38bdf8" />
        <rect x="19" y="15" width="10" height="16" rx="3" fill="#e2e8f0" />
        <circle cx="16" cy="36" r="5" fill="#94a3b8" />
        <circle cx="22" cy="36" r="4" fill="#cbd5e1" />
        <path d="M18 39 L16 44 L20 42" stroke="#ffc857" strokeWidth="1.8" fill="none" />
      </svg>
    );
  }
  if (kind === 'comms') {
    return (
      <svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true">
        <rect x="5" y="17" width="11" height="11" rx="2" fill="#38bdf8" />
        <rect x="32" y="17" width="11" height="11" rx="2" fill="#38bdf8" />
        <rect x="18" y="14" width="12" height="16" rx="3" fill="#c084fc" />
        <path d="M20 33 Q24 39 28 33" stroke="#ffc857" strokeWidth="2.2" fill="none" />
        <path d="M17 37 Q24 44 31 37" stroke="#38bdf8" strokeWidth="1.8" fill="none" />
      </svg>
    );
  }
  if (kind === 'nav') {
    return (
      <svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true">
        <rect x="6" y="15" width="11" height="10" rx="2" fill="#38bdf8" />
        <rect x="31" y="15" width="11" height="10" rx="2" fill="#38bdf8" />
        <rect x="19" y="12" width="10" height="16" rx="3" fill="#4de1d2" />
        <path d="M24 29 C28 29 30 33 24 41 C18 33 20 29 24 29 Z" fill="#ffc857" />
        <circle cx="24" cy="33" r="2" fill="#090f26" />
      </svg>
    );
  }
  // ISS
  return (
    <svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true">
      <line x1="6" y1="24" x2="42" y2="24" stroke="#cbd5e1" strokeWidth="3" />
      <rect x="8" y="10" width="7" height="28" rx="1.5" fill="#38bdf8" />
      <rect x="33" y="10" width="7" height="28" rx="1.5" fill="#38bdf8" />
      <rect x="20" y="14" width="8" height="20" rx="3" fill={accent || '#ffc857'} />
    </svg>
  );
}

function SatelliteSelector({ satellites, selectedSatelliteId, onSelectSatellite }) {
  return (
    <section
      className="sat-selector-section"
      aria-label="Choose a satellite to simulate"
    >
      <div className="sat-selector-grid" role="listbox" aria-label="Satellites">
        {satellites.map((sat) => {
          const isSelected = sat.id === selectedSatelliteId;
          return (
            <button
              key={sat.id}
              type="button"
              role="option"
              aria-selected={isSelected}
              className={`sat-selector-card ${isSelected ? 'is-selected' : ''}`}
              onClick={() => onSelectSatellite(sat.id)}
              aria-label={`Select ${sat.name}, ${sat.type}`}
            >
              <div className="sat-selector-illus">
                <SatelliteMiniSvg
                  kind={sat.simulation?.iconKind}
                  accent={sat.simulation?.accentColor}
                />
              </div>

              <div className="sat-selector-body">
                <span className="sat-selector-name">{sat.name}</span>
                <span className="sat-selector-desc">{sat.shortDescription}</span>
              </div>

              {isSelected && (
                <span className="sat-selector-check" aria-hidden="true">
                  <Check size={12} strokeWidth={3} />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}

export default memo(SatelliteSelector);
