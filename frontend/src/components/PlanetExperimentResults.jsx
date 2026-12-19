import { Orbit, RotateCcw, Scale, Weight } from 'lucide-react';
import { AU_IN_METERS } from '../simulation/orbitalMechanics';
import {
  formatDurationFromSeconds,
  formatMassScientific,
} from '../simulation/planetSimulation';
import './PlanetExperimentResults.css';

export default function PlanetExperimentResults({
  planet,
  experiment,
  mode,
  onResetToOriginal,
}) {
  const {
    originalParams,
    modifiedParams,
    originalGravity,
    modifiedGravity,
    originalOrbit,
    modifiedOrbit,
    ratios,
    isModified,
    display,
  } = experiment;

  const comparisonRows = [
    {
      label: 'Planet Mass',
      original: formatMassScientific(originalParams.massKg),
      modified: `${formatMassScientific(modifiedParams.massKg)} (${ratios.massRatio.toFixed(2)}×)`,
      changed: Math.abs(ratios.massRatio - 1) > 0.005,
    },
    {
      label: 'Planet Radius',
      original: `${Math.round(display.originalRadiusKm).toLocaleString()} km`,
      modified: `${Math.round(display.radiusKm).toLocaleString()} km (${ratios.radiusRatio.toFixed(2)}×)`,
      changed: Math.abs(ratios.radiusRatio - 1) > 0.005,
    },
    {
      label: 'Surface Gravity (g)',
      original: `${originalGravity.gravityMs2.toFixed(2)} m/s² (${originalGravity.earthRelativeG.toFixed(2)}× Earth)`,
      modified: `${modifiedGravity.gravityMs2.toFixed(2)} m/s² (${modifiedGravity.earthRelativeG.toFixed(2)}× Earth)`,
      changed: Math.abs(modifiedGravity.gravityMs2 - originalGravity.gravityMs2) > 0.05,
    },
    {
      label: '60 kg Person Weight (W)',
      original: `${originalGravity.weightNewtons.toFixed(1)} N`,
      modified: `${modifiedGravity.weightNewtons.toFixed(1)} N`,
      changed: Math.abs(modifiedGravity.weightNewtons - originalGravity.weightNewtons) > 1,
    },
    {
      label: 'Distance from Sun',
      original: `${display.originalDistanceAu.toFixed(2)} AU`,
      modified: `${display.distanceAu.toFixed(2)} AU (${display.distanceMillionKm.toFixed(1)}M km)`,
      changed: Math.abs(ratios.distanceRatio - 1) > 0.005,
    },
    {
      label: 'Circular Orbital Speed',
      original: `${(originalOrbit.circularSpeedMs / 1000).toFixed(2)} km/s`,
      modified: `${(modifiedOrbit.circularSpeedMs / 1000).toFixed(2)} km/s`,
      changed: Math.abs(modifiedOrbit.circularSpeedMs - originalOrbit.circularSpeedMs) > 50,
    },
    {
      label: 'Initial Velocity',
      original: `${(originalParams.velocityMs / 1000).toFixed(2)} km/s`,
      modified: `${(modifiedParams.velocityMs / 1000).toFixed(2)} km/s`,
      changed: Math.abs(modifiedParams.velocityMs - originalParams.velocityMs) > 50,
    },
    {
      label: 'Simulated Orbital Period',
      original: formatDurationFromSeconds(originalOrbit.circularPeriodSeconds),
      modified: formatDurationFromSeconds(modifiedOrbit.actualPeriodSeconds),
      changed:
        modifiedOrbit.actualPeriodSeconds === null ||
        Math.abs(modifiedOrbit.actualPeriodSeconds - originalOrbit.circularPeriodSeconds) > 8640,
    },
  ];

  return (
    <section className="results-section" aria-label="Experiment results and comparisons">
      <div className="results-two-col">
        <article className="result-card">
          <div className="result-eyebrow result-eyebrow--coral">
            <Weight size={13} aria-hidden="true" />
            <span>Gravity Experiment (g = GM/R²)</span>
          </div>
          <h3 className="result-card-title">Surface Gravity & Weight</h3>

          <div className="result-stats-grid">
            <div className="result-stat-box">
              <span className="result-stat-label">Surface Gravity (g)</span>
              <span className="result-stat-value">
                {modifiedGravity.gravityMs2.toFixed(2)} m/s²
              </span>
              <span className="result-stat-sub">
                {modifiedGravity.earthRelativeG.toFixed(2)}× Earth gravity
              </span>
            </div>

            <div className="result-stat-box">
              <span className="result-stat-label">Person’s Mass (Fixed)</span>
              <span className="result-stat-value">
                {modifiedGravity.personMassKg} kg
              </span>
              <span className="result-stat-sub">
                Mass never changes in space!
              </span>
            </div>

            <div className="result-stat-box result-stat-box--full">
              <span className="result-stat-label">
                Weight Force on {planet.name} (W = m × g)
              </span>
              <span className="result-stat-value">
                {modifiedGravity.weightNewtons.toFixed(1)} N
              </span>
              <span className="result-stat-sub">
                Feels like {modifiedGravity.earthEquivalentFeelKg.toFixed(1)} kg would feel on Earth
                {mode === 'advanced'
                  ? ` (${modifiedGravity.personMassKg} kg × ${modifiedGravity.gravityMs2.toFixed(2)} m/s²)`
                  : ''}
              </span>
            </div>
          </div>
        </article>

        <article className="result-card">
          <div className="result-eyebrow result-eyebrow--cyan">
            <Orbit size={13} aria-hidden="true" />
            <span>Orbital Experiment (Around the Sun)</span>
          </div>
          <h3 className="result-card-title">Circular vs. Active Trajectory</h3>

          <div className="result-stats-grid">
            <div className="result-stat-box">
              <span className="result-stat-label">Circular Orbit Speed</span>
              <span className="result-stat-value">
                {(modifiedOrbit.circularSpeedMs / 1000).toFixed(2)} km/s
              </span>
              <span className="result-stat-sub">
                {mode === 'advanced'
                  ? `${Math.round(modifiedOrbit.circularSpeedMs).toLocaleString()} m/s`
                  : 'Speed needed for a perfect circle'}
              </span>
            </div>

            <div className="result-stat-box">
              <span className="result-stat-label">Circular Orbit Period</span>
              <span className="result-stat-value">
                {formatDurationFromSeconds(modifiedOrbit.circularPeriodSeconds)}
              </span>
              <span className="result-stat-sub">
                At {(modifiedParams.distanceM / AU_IN_METERS).toFixed(2)} AU
              </span>
            </div>

            <div className="result-stat-box result-stat-box--full">
              <span className="result-stat-label">
                Active Trajectory (at {(modifiedParams.velocityMs / 1000).toFixed(2)} km/s)
              </span>
              <span className="result-stat-value">
                {modifiedOrbit.isBound
                  ? `Bound Orbit • Period: ${formatDurationFromSeconds(modifiedOrbit.actualPeriodSeconds)}`
                  : 'Escape Trajectory • Unbound'}
              </span>
              <span className="result-stat-sub">
                {modifiedOrbit.isBound
                  ? `Closest: ${(modifiedOrbit.perihelionM / AU_IN_METERS).toFixed(2)} AU • Farthest: ${(modifiedOrbit.aphelionM / AU_IN_METERS).toFixed(2)} AU (e = ${modifiedOrbit.eccentricity.toFixed(3)})`
                  : `Velocity exceeds escape speed (${(modifiedOrbit.escapeSpeedMs / 1000).toFixed(2)} km/s)`}
              </span>
            </div>
          </div>
        </article>
      </div>

      <article className="orig-mod-card" aria-labelledby="orig-mod-heading">
        <div className="orig-mod-header">
          <div>
            <div className="result-eyebrow result-eyebrow--cyan">
              <Scale size={13} aria-hidden="true" />
              <span>Original vs. Modified</span>
            </div>
            <h3 id="orig-mod-heading" className="result-card-title" style={{ marginBottom: 0 }}>
              How Your Changes Compare to Real {planet.name}
            </h3>
          </div>

          <button
            type="button"
            className="btn-reset-original"
            onClick={onResetToOriginal}
            disabled={!isModified}
          >
            <RotateCcw size={14} aria-hidden="true" />
            <span>Reset to Original</span>
          </button>
        </div>

        <div className="orig-mod-table-wrap">
          <table className="orig-mod-table">
            <thead>
              <tr>
                <th>Property</th>
                <th>Original {planet.name}</th>
                <th>Current Experiment</th>
              </tr>
            </thead>
            <tbody>
              {comparisonRows.map((row) => (
                <tr key={row.label}>
                  <td>{row.label}</td>
                  <td>{row.original}</td>
                  <td className={row.changed ? 'is-changed' : ''}>{row.modified}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>
    </section>
  );
}

