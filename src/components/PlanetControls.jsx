import { Gauge, Maximize2, RotateCcw, Sliders, Sun, Weight } from 'lucide-react';
import {
  formatMassScientific,
  getVelocitySliderBounds,
} from '../simulation/planetSimulation';
import { AU_IN_METERS } from '../simulation/orbitalMechanics';
import './PlanetControls.css';

export default function PlanetControls({
  planet,
  params,
  originalParams,
  isModified,
  mode,
  onUpdateParam,
  onMatchCircularVelocity,
  onResetToOriginal,
}) {
  const massRatio = params.massKg / originalParams.massKg;
  const radiusRatio = params.radiusM / originalParams.radiusM;
  const distanceRatio = params.distanceM / originalParams.distanceM;
  const velocityBounds = getVelocitySliderBounds(params.distanceM, params.velocityMs);

  const velocityRatioCirc =
    velocityBounds.circularSpeedMs > 0
      ? params.velocityMs / velocityBounds.circularSpeedMs
      : 1;

  return (
    <section
      className="planet-controls-card"
      aria-labelledby="planet-controls-heading"
    >
      <div className="controls-card-header">
        <div>
          <div className="controls-eyebrow">
            <Sliders size={13} aria-hidden="true" />
            <span>Experiment Controls</span>
          </div>
          <h2 id="planet-controls-heading" className="controls-title">
            Adjust {planet.name}’s Properties
          </h2>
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

      <div className="sliders-stack">
        <div className="slider-control-box">
          <div className="slider-top-row">
            <label htmlFor="slider-mass" className="slider-label">
              <Weight size={16} color="#fb7185" aria-hidden="true" />
              <span>Planet Mass</span>
            </label>
            <span className="slider-value-badge">
              {massRatio.toFixed(2)}× {planet.name}
            </span>
          </div>
          <input
            id="slider-mass"
            type="range"
            min="0.2"
            max="3"
            step="0.05"
            value={Number(massRatio.toFixed(2))}
            onChange={(e) =>
              onUpdateParam('massKg', originalParams.massKg * Number(e.target.value))
            }
            className="planet-range-input"
          />
          <div className="slider-sub-row">
            <span>0.2× Lighter</span>
            <span>
              {mode === 'advanced'
                ? formatMassScientific(params.massKg)
                : `Mass stays fixed while gravity changes weight!`}
            </span>
            <span>3.0× Heavier</span>
          </div>
        </div>

        <div className="slider-control-box">
          <div className="slider-top-row">
            <label htmlFor="slider-radius" className="slider-label">
              <Maximize2 size={16} color="#22d3ee" aria-hidden="true" />
              <span>Planet Radius</span>
            </label>
            <span className="slider-value-badge">
              {Math.round(params.radiusM / 1000).toLocaleString()} km ({radiusRatio.toFixed(2)}×)
            </span>
          </div>
          <input
            id="slider-radius"
            type="range"
            min="0.5"
            max="2"
            step="0.05"
            value={Number(radiusRatio.toFixed(2))}
            onChange={(e) =>
              onUpdateParam('radiusM', originalParams.radiusM * Number(e.target.value))
            }
            className="planet-range-input"
          />
          <div className="slider-sub-row">
            <span>0.5× Smaller</span>
            <span>
              {mode === 'advanced'
                ? `R = ${params.radiusM.toExponential(2)} m`
                : 'Smaller radius packs mass closer!'}
            </span>
            <span>2.0× Wider</span>
          </div>
        </div>

        <div className="slider-control-box">
          <div className="slider-top-row">
            <label htmlFor="slider-distance" className="slider-label">
              <Sun size={16} color="#facc15" aria-hidden="true" />
              <span>Distance from Sun</span>
            </label>
            <span className="slider-value-badge">
              {(params.distanceM / AU_IN_METERS).toFixed(2)} AU ({(params.distanceM / 1e9).toFixed(1)}M km)
            </span>
          </div>
          <input
            id="slider-distance"
            type="range"
            min="0.4"
            max="2"
            step="0.05"
            value={Number(distanceRatio.toFixed(2))}
            onChange={(e) =>
              onUpdateParam('distanceM', originalParams.distanceM * Number(e.target.value))
            }
            className="planet-range-input"
          />
          <div className="slider-sub-row">
            <span>0.4× Closer</span>
            <span>
              {mode === 'advanced'
                ? `r₀ = ${params.distanceM.toExponential(2)} m`
                : 'Closer planets feel a stronger Sun pull!'}
            </span>
            <span>2.0× Farther</span>
          </div>
        </div>

        <div className="slider-control-box">
          <div className="slider-top-row">
            <label htmlFor="slider-velocity" className="slider-label">
              <Gauge size={16} color="#2dd4bf" aria-hidden="true" />
              <span>Initial Orbital Velocity</span>
            </label>
            <span className="slider-value-badge">
              {(params.velocityMs / 1000).toFixed(2)} km/s ({Math.round(velocityRatioCirc * 100)}% of v_circ)
            </span>
          </div>
          <input
            id="slider-velocity"
            type="range"
            min={velocityBounds.minMs}
            max={velocityBounds.maxMs}
            step={velocityBounds.stepMs}
            value={Math.round(params.velocityMs)}
            onChange={(e) => onUpdateParam('velocityMs', Number(e.target.value))}
            className="planet-range-input"
          />
          <div className="slider-sub-row">
            <span>{(velocityBounds.minMs / 1000).toFixed(1)} km/s</span>
            <button
              type="button"
              className="btn-match-circular"
              onClick={onMatchCircularVelocity}
            >
              Match Circular Speed ({(velocityBounds.circularSpeedMs / 1000).toFixed(2)} km/s)
            </button>
            <span>{(velocityBounds.maxMs / 1000).toFixed(1)} km/s</span>
          </div>
        </div>
      </div>
    </section>
  );
}

