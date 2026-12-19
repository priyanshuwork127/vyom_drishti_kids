import { Sparkles } from 'lucide-react';
import { getBodyTelemetry } from '../simulation/nBodySimulation';
import {
  formatDurationFromSeconds,
  formatMassScientific,
} from '../simulation/planetSimulation';
import './PlanetInformation.css';

export default function PlanetInformation({ body, sunBody }) {
  if (!body) return null;

  const telemetry = getBodyTelemetry(body, sunBody);
  const orbitEstimate = telemetry.orbitEstimate;

  let periodText = 'Central Star';
  let trajectoryText = 'System anchor';
  if (!body.isStar && orbitEstimate) {
    periodText = orbitEstimate.isBound
      ? formatDurationFromSeconds(orbitEstimate.actualPeriodSeconds)
      : 'Unbound (Escape)';
    trajectoryText = orbitEstimate.isBound
      ? `Bound (e = ${orbitEstimate.eccentricity.toFixed(3)})`
      : 'Escaping Sun';
  }

  return (
    <section className="playground-info-card" aria-labelledby="playground-info-heading">
      <div className="playground-info-header">
        <div>
          <div className="playground-info-eyebrow">
            <Sparkles size={12} aria-hidden="true" />
            <span>
              {body.isStar ? 'Central Star' : body.isCustom ? 'Custom Planet' : 'Selected Planet'}
            </span>
          </div>
          <h2 id="playground-info-heading" className="playground-info-name">
            {body.name}
          </h2>
        </div>
      </div>

      <div className="playground-info-grid">
        <div className="playground-info-box">
          <span className="playground-info-label">Current Mass</span>
          <span className="playground-info-val">
            {formatMassScientific(body.massKg)}
          </span>
        </div>

        <div className="playground-info-box">
          <span className="playground-info-label">Current Speed</span>
          <span className="playground-info-val">
            {telemetry.speedKmPerSec.toFixed(2)} km/s
          </span>
          <span className="playground-info-sub">
            {Math.round(telemetry.speedMs).toLocaleString()} m/s
          </span>
        </div>

        <div className="playground-info-box">
          <span className="playground-info-label">Distance from Sun</span>
          <span className="playground-info-val">
            {body.isStar ? '0.00 AU' : `${telemetry.distanceAu.toFixed(2)} AU`}
          </span>
          <span className="playground-info-sub">
            {body.isStar ? 'Center focus' : `${telemetry.distanceMillionKm.toFixed(1)} million km`}
          </span>
        </div>

        <div className="playground-info-box">
          <span className="playground-info-label">Surface Gravity</span>
          <span className="playground-info-val">
            {telemetry.surfaceGravityMs2.toFixed(2)} m/s²
          </span>
          <span className="playground-info-sub">g = GM / R²</span>
        </div>

        <div className="playground-info-box">
          <span className="playground-info-label">Orbital Period Estimate</span>
          <span className="playground-info-val">{periodText}</span>
          <span className="playground-info-sub">{trajectoryText}</span>
        </div>

        <div className="playground-info-box">
          <span className="playground-info-label">Gravity Pull Felt (N-Body)</span>
          <span className="playground-info-val">
            {telemetry.accelerationMs2.toExponential(2)} m/s²
          </span>
          <span className="playground-info-sub">Sum of all bodies</span>
        </div>
      </div>
    </section>
  );
}

