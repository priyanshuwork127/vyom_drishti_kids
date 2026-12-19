import {
  ArrowUpFromLine,
  Clock,
  Compass,
  Satellite,
  Sparkles,
  Target,
} from 'lucide-react';
import './SatelliteInfoPanel.css';

export default function SatelliteInfoPanel({ satellite }) {
  const { metrics } = satellite;

  return (
    <article className="sat-info-card" aria-labelledby="selected-satellite-name">
      <div>
        <div className="sat-info-header">
          <div>
            <div className="sat-info-type-pill">
              <Satellite size={13} aria-hidden="true" />
              <span>{satellite.type}</span>
            </div>
            <h2 id="selected-satellite-name" className="sat-info-title">
              {satellite.name}
            </h2>
          </div>

          <span className="sat-info-dataset-pill">
            <Sparkles size={12} aria-hidden="true" />
            <span>Illustrative Dataset</span>
          </span>
        </div>

        <p className="sat-info-desc">{satellite.shortDescription}</p>

        <div className="sat-metrics-grid">
          <div className="sat-metric-box">
            <div className="sat-metric-label">
              <ArrowUpFromLine size={14} color="#22d3ee" aria-hidden="true" />
              <span>Altitude</span>
            </div>
            <div className="sat-metric-value">
              {metrics.altitudeKm.toLocaleString()} km
            </div>
          </div>

          <div className="sat-metric-box">
            <div className="sat-metric-label">
              <Compass size={14} color="#facc15" aria-hidden="true" />
              <span>Inclination</span>
            </div>
            <div className="sat-metric-value">
              {metrics.inclinationDeg}°
            </div>
          </div>

          <div className="sat-metric-box">
            <div className="sat-metric-label">
              <Clock size={14} color="#c084fc" aria-hidden="true" />
              <span>Orbital Period</span>
            </div>
            <div className="sat-metric-value">
              {metrics.orbitalPeriodMin.toLocaleString()} min
            </div>
          </div>
        </div>
      </div>

      <div className="sat-purpose-box">
        <h3 className="sat-purpose-title">
          <Target size={16} color="#fde047" aria-hidden="true" />
          <span>Mission Purpose</span>
        </h3>
        <p className="sat-purpose-text">{satellite.missionPurpose}</p>
      </div>
    </article>
  );
}
