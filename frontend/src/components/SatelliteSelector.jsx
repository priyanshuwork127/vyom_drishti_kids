import { memo } from 'react';
import { CloudSun, Navigation, Orbit, Radio } from 'lucide-react';
import './SatelliteSelector.css';

const SATELLITE_ICONS = {
  station: Orbit,
  weather: CloudSun,
  comms: Radio,
  nav: Navigation,
};

function SatelliteSelector({ satellites, selectedSatelliteId, onSelectSatellite }) {
  return (
    <section
      className="sat-selector-section"
      aria-label="Choose a satellite to simulate"
    >
      <div className="sat-selector-grid" role="listbox" aria-label="Example Satellites">
        {satellites.map((sat) => {
          const isSelected = sat.id === selectedSatelliteId;
          const Icon = SATELLITE_ICONS[sat.simulation.iconKind] || Orbit;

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
              <div className="sat-selector-top">
                <span className="sat-selector-icon">
                  <Icon
                    size={21}
                    color={sat.simulation.accentColor}
                    aria-hidden="true"
                  />
                </span>
                <span className="sat-selector-type">{sat.type}</span>
              </div>

              <span className="sat-selector-name">{sat.name}</span>
              <span className="sat-selector-desc">{sat.shortDescription}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

export default memo(SatelliteSelector);
