import { Apple, Orbit, RotateCcw, Scale, Sparkles } from 'lucide-react';
import {
  EARTH_STANDARD_GRAVITY,
  REFERENCE_PERSON_MASS_KG,
} from '../simulation/gravity';
import { AU_IN_METERS } from '../simulation/orbitalMechanics';
import {
  formatDurationFromSeconds,
  getVelocitySliderBounds,
} from '../simulation/planetSimulation';
import PlanetOrbitCanvas from './PlanetOrbitCanvas';

function PlanetQuickDropdown({ id, planets, selectedPlanetId, onSelectPlanet }) {
  return (
    <select
      id={id}
      className="plab-planet-select"
      value={selectedPlanetId}
      onChange={(e) => onSelectPlanet(e.target.value)}
      aria-label="Choose a planet"
    >
      {planets.map((p) => (
        <option key={p.id} value={p.id}>
          {p.name}
        </option>
      ))}
    </select>
  );
}

/* =====================================================================
   EXPERIMENT 2 — GRAVITY LAB
   ===================================================================== */
export function GravityLabView({
  planets,
  selectedPlanet,
  params,
  experiment,
  onSelectPlanet,
  onUpdateParam,
  onResetToOriginal,
}) {
  const { originalParams, modifiedGravity, originalGravity, ratios } = experiment;
  const maxBarG = Math.max(28, modifiedGravity.gravityMs2, EARTH_STANDARD_GRAVITY * 1.2);
  const planetBarPct = Math.min(100, Math.round((modifiedGravity.gravityMs2 / maxBarG) * 100));
  const earthBarPct = Math.min(100, Math.round((EARTH_STANDARD_GRAVITY / maxBarG) * 100));
  const visualRadius = Math.max(36, Math.min(84, Math.round(54 * ratios.radiusRatio)));

  return (
    <div className="plab-sim-grid plab-workspace-enter">
      <section className="plab-panel-card" aria-label="Gravity Lab visualization">
        <div className="plab-panel-head">
          <div>
            <h2 className="plab-panel-title">
              <Apple size={20} color="#fb7185" aria-hidden="true" />
              <span>Gravity Lab — {selectedPlanet.name}</span>
            </h2>
            <p className="plab-panel-desc">
              See how planet mass and radius change surface gravity using g = G × M / R².
            </p>
          </div>
          <PlanetQuickDropdown
            id="grav-planet-select"
            planets={planets}
            selectedPlanetId={selectedPlanet.id}
            onSelectPlanet={onSelectPlanet}
          />
        </div>

        <div style={{ textAlign: 'center', padding: '1rem', borderRadius: 18, background: 'rgba(9,15,38,0.62)', border: '1px solid rgba(120,101,248,0.22)' }}>
          <svg viewBox="0 0 280 185" style={{ width: '100%', maxWidth: 300 }} role="img" aria-label={`${selectedPlanet.name} gravity sphere`}>
            <circle cx="140" cy="92" r={visualRadius + 10} fill={selectedPlanet.visual?.glowColor || 'rgba(120,101,248,0.25)'} />
            <circle cx="140" cy="92" r={visualRadius} fill={selectedPlanet.visual?.baseColor || '#38bdf8'} />
            <circle cx={140 - visualRadius * 0.28} cy={92 - visualRadius * 0.25} r={visualRadius * 0.26} fill={selectedPlanet.visual?.highlightColor || '#bae6fd'} opacity="0.35" />
            <text x="140" y="176" textAnchor="middle" fill="#e2e8f0" fontSize="13" fontWeight="800" fontFamily="Nunito, sans-serif">
              {selectedPlanet.name} • {modifiedGravity.gravityMs2.toFixed(2)} m/s²
            </text>
          </svg>
        </div>

        <div className="plab-metrics-pair" style={{ marginTop: '0.95rem', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))' }}>
          <div className="plab-metric-tile">
            <span className="plab-metric-label">Surface Gravity (g)</span>
            <span className="plab-metric-val">{modifiedGravity.gravityMs2.toFixed(2)} m/s²</span>
            <span className="plab-metric-sub">Original: {originalGravity.gravityMs2.toFixed(2)} m/s²</span>
          </div>
          <div className="plab-metric-tile">
            <span className="plab-metric-label">Fixed Person Mass</span>
            <span className="plab-metric-val">{REFERENCE_PERSON_MASS_KG} kg</span>
            <span className="plab-metric-sub">Mass never changes!</span>
          </div>
          <div className="plab-metric-tile">
            <span className="plab-metric-label">Weight on {selectedPlanet.name}</span>
            <span className="plab-metric-val">{modifiedGravity.weightNewtons.toFixed(1)} N</span>
            <span className="plab-metric-sub">Feels like {modifiedGravity.earthEquivalentFeelKg.toFixed(1)} kg</span>
          </div>
          <div className="plab-metric-tile">
            <span className="plab-metric-label">Compared to Earth</span>
            <span className="plab-metric-val">{modifiedGravity.earthRelativeG.toFixed(2)}× Earth</span>
            <span className="plab-metric-sub">Earth = 9.81 m/s²</span>
          </div>
        </div>
      </section>

      <section className="plab-panel-card" aria-label="Gravity Lab controls">
        <div className="plab-panel-head">
          <h2 className="plab-panel-title">
            <Sparkles size={18} color="#ffc857" aria-hidden="true" />
            <span>Gravity Controls</span>
          </h2>
          <button type="button" className="plab-ghost-btn" onClick={onResetToOriginal}>
            <RotateCcw size={14} aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>

        <div className="plab-slider-row">
          <div className="plab-slider-top">
            <span>Planet Mass</span>
            <span className="plab-slider-val">{ratios.massRatio.toFixed(2)}× Original</span>
          </div>
          <input
            type="range"
            className="plab-range"
            min={originalParams.massKg * 0.2}
            max={originalParams.massKg * 3.0}
            step={originalParams.massKg * 0.05}
            value={Math.min(originalParams.massKg * 3.0, Math.max(originalParams.massKg * 0.2, params.massKg))}
            onChange={(e) => onUpdateParam('massKg', Number(e.target.value))}
          />
          <small style={{ color: '#aab9d0' }}>Heavier planets pull harder on everything.</small>
        </div>

        <div className="plab-slider-row">
          <div className="plab-slider-top">
            <span>Planet Radius</span>
            <span className="plab-slider-val">
              {Math.round(params.radiusM / 1000).toLocaleString()} km ({ratios.radiusRatio.toFixed(2)}×)
            </span>
          </div>
          <input
            type="range"
            className="plab-range"
            min={originalParams.radiusM * 0.5}
            max={originalParams.radiusM * 2.0}
            step={originalParams.radiusM * 0.02}
            value={Math.min(originalParams.radiusM * 2.0, Math.max(originalParams.radiusM * 0.5, params.radiusM))}
            onChange={(e) => onUpdateParam('radiusM', Number(e.target.value))}
          />
          <small style={{ color: '#aab9d0' }}>Smaller radius packs mass closer, boosting surface gravity!</small>
        </div>

        <div className="plab-bar-compare">
          <div>
            <div className="plab-slider-top" style={{ fontSize: '0.8rem' }}>
              <span>{selectedPlanet.name} Gravity</span>
              <span style={{ color: '#7865f8' }}>{modifiedGravity.gravityMs2.toFixed(2)} m/s²</span>
            </div>
            <div className="plab-bar-track">
              <div className="plab-bar-fill" style={{ width: `${planetBarPct}%`, background: 'linear-gradient(90deg, #7865f8, #c084fc)' }} />
            </div>
          </div>
          <div>
            <div className="plab-slider-top" style={{ fontSize: '0.8rem' }}>
              <span>Earth Gravity</span>
              <span style={{ color: '#4de1d2' }}>9.81 m/s²</span>
            </div>
            <div className="plab-bar-track">
              <div className="plab-bar-fill" style={{ width: `${earthBarPct}%`, background: 'linear-gradient(90deg, #4de1d2, #38bdf8)' }} />
            </div>
          </div>
        </div>

        <p style={{ color: '#cbd5e1', fontSize: '0.86rem', lineHeight: 1.55, margin: '1rem 0 0' }}>
          <strong style={{ color: '#ffc857' }}>Why?</strong> Gravity depends on both how much stuff (mass) is inside a planet and how close you stand to its center (radius).
        </p>
      </section>
    </div>
  );
}

/* =====================================================================
   EXPERIMENT 4 — ORBIT EXPERIMENT
   ===================================================================== */
export function OrbitExperimentView({
  planets,
  selectedPlanet,
  params,
  experiment,
  simState,
  isPlaying,
  onTogglePlay,
  onResetOrbit,
  speedMultiplier,
  onChangeSpeed,
  onSelectPlanet,
  onUpdateParam,
  onMatchCircularVelocity,
}) {
  const { originalParams, modifiedOrbit, display } = experiment;
  const bounds = getVelocitySliderBounds(params.distanceM, params.velocityMs);

  const trajectoryText =
    modifiedOrbit.trajectoryType === 'escape'
      ? 'Escape Trajectory'
      : modifiedOrbit.trajectoryType === 'circular'
        ? 'Circular Orbit'
        : modifiedOrbit.trajectoryType === 'inner-ellipse'
          ? 'Inward Elliptical Orbit'
          : 'Wide Elliptical Orbit';

  return (
    <div className="plab-sim-grid plab-workspace-enter">
      <div className="plab-panel-card plab-orbit-shell">
        <div className="plab-panel-head">
          <div>
            <h2 className="plab-panel-title">
              <Orbit size={19} color="#c084fc" aria-hidden="true" />
              <span>Orbit Experiment</span>
            </h2>
            <p className="plab-panel-desc">
              Test Distance &amp; Velocity to switch between circular, elliptical, and escape paths!
            </p>
          </div>
          <span className={`plab-status-chip ${modifiedOrbit.isBound ? '' : 'is-escape'}`}>
            {trajectoryText}
          </span>
        </div>

        <PlanetOrbitCanvas
          planet={selectedPlanet}
          params={params}
          originalParams={originalParams}
          simState={simState}
          orbitAnalysis={modifiedOrbit}
          isPlaying={isPlaying}
          onTogglePlay={onTogglePlay}
          onResetOrbit={onResetOrbit}
          speedMultiplier={speedMultiplier}
          onChangeSpeed={onChangeSpeed}
        />
      </div>

      <section className="plab-panel-card" aria-label="Orbit Experiment Controls">
        <div className="plab-panel-head">
          <h2 className="plab-panel-title">Orbit Controls</h2>
          <PlanetQuickDropdown
            id="orbit-exp-planet-select"
            planets={planets}
            selectedPlanetId={selectedPlanet.id}
            onSelectPlanet={onSelectPlanet}
          />
        </div>

        <div className="plab-slider-row">
          <div className="plab-slider-top">
            <span>Distance from Sun</span>
            <span className="plab-slider-val">{display.distanceAu.toFixed(2)} AU</span>
          </div>
          <input
            type="range"
            className="plab-range"
            min={originalParams.distanceM * 0.4}
            max={originalParams.distanceM * 2.0}
            step={originalParams.distanceM * 0.02}
            value={Math.min(originalParams.distanceM * 2.0, Math.max(originalParams.distanceM * 0.4, params.distanceM))}
            onChange={(e) => onUpdateParam('distanceM', Number(e.target.value))}
          />
        </div>

        <div className="plab-slider-row">
          <div className="plab-slider-top">
            <span>Initial Orbital Velocity</span>
            <span className="plab-slider-val">{(params.velocityMs / 1000).toFixed(2)} km/s</span>
          </div>
          <input
            type="range"
            className="plab-range"
            min={bounds.minMs}
            max={bounds.maxMs}
            step={bounds.stepMs}
            value={params.velocityMs}
            onChange={(e) => onUpdateParam('velocityMs', Number(e.target.value))}
          />
          <button
            type="button"
            className="plab-ghost-btn"
            style={{ marginTop: '0.55rem', width: '100%', justifyContent: 'center' }}
            onClick={onMatchCircularVelocity}
          >
            Match Circular Speed ({(modifiedOrbit.circularSpeedMs / 1000).toFixed(2)} km/s)
          </button>
        </div>

        <div className="plab-metrics-pair">
          <div className="plab-metric-tile">
            <span className="plab-metric-label">Orbit Status</span>
            <span className="plab-metric-val">{modifiedOrbit.isBound ? 'Bound Orbit' : 'Escapes Sun'}</span>
          </div>
          <div className="plab-metric-tile">
            <span className="plab-metric-label">Orbital Period</span>
            <span className="plab-metric-val" style={{ fontSize: '0.96rem' }}>
              {formatDurationFromSeconds(modifiedOrbit.actualPeriodSeconds)}
            </span>
          </div>
          <div className="plab-metric-tile">
            <span className="plab-metric-label">Closest Distance</span>
            <span className="plab-metric-val">
              {(modifiedOrbit.perihelionM / AU_IN_METERS).toFixed(2)} AU
            </span>
          </div>
          <div className="plab-metric-tile">
            <span className="plab-metric-label">Farthest Distance</span>
            <span className="plab-metric-val">
              {modifiedOrbit.aphelionM
                ? `${(modifiedOrbit.aphelionM / AU_IN_METERS).toFixed(2)} AU`
                : '∞ (Escape)'}
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}

/* =====================================================================
   EXPERIMENT 5 — WEIGHT EXPLORER
   ===================================================================== */
export function WeightExplorerView({
  planets,
  selectedPlanet,
  experiment,
  onSelectPlanet,
}) {
  const { modifiedGravity } = experiment;
  const earthWeightN = REFERENCE_PERSON_MASS_KG * EARTH_STANDARD_GRAVITY;
  const maxWeight = Math.max(earthWeightN * 1.4, modifiedGravity.weightNewtons * 1.15);
  const planetPct = Math.min(100, Math.round((modifiedGravity.weightNewtons / maxWeight) * 100));
  const earthPct = Math.min(100, Math.round((earthWeightN / maxWeight) * 100));

  return (
    <div className="plab-sim-grid plab-workspace-enter">
      <section className="plab-astro-stage" aria-label="Astronaut Weight Explorer">
        <img
          src="/assets/kid-astronaut-moon.jpg"
          alt="Friendly child astronaut"
          className="plab-astro-img"
        />
        <h2 className="plab-panel-title" style={{ justifyContent: 'center' }}>
          <Scale size={20} color="#ffc857" aria-hidden="true" />
          <span>Astronaut on {selectedPlanet.name}</span>
        </h2>
        <p style={{ color: '#aab9d0', fontSize: '0.9rem', maxWidth: '38ch', margin: '0.45rem 0 0' }}>
          An astronaut’s <strong style={{ color: '#f8fafc' }}>mass stays {REFERENCE_PERSON_MASS_KG} kg</strong>{' '}
          everywhere in space, while <strong style={{ color: '#ffc857' }}>weight changes</strong> with gravity!
        </p>
      </section>

      <section className="plab-panel-card" aria-label="Weight Comparison Details">
        <div className="plab-panel-head">
          <h2 className="plab-panel-title">Choose a Planet</h2>
          <PlanetQuickDropdown
            id="weight-planet-select"
            planets={planets}
            selectedPlanetId={selectedPlanet.id}
            onSelectPlanet={onSelectPlanet}
          />
        </div>

        <div className="plab-metrics-pair">
          <div className="plab-metric-tile">
            <span className="plab-metric-label">Person Mass (Fixed)</span>
            <span className="plab-metric-val">{REFERENCE_PERSON_MASS_KG} kg</span>
            <span className="plab-metric-sub">Same on every planet</span>
          </div>
          <div className="plab-metric-tile">
            <span className="plab-metric-label">Surface Gravity</span>
            <span className="plab-metric-val">{modifiedGravity.gravityMs2.toFixed(2)} m/s²</span>
            <span className="plab-metric-sub">{modifiedGravity.earthRelativeG.toFixed(2)}× Earth</span>
          </div>
          <div className="plab-metric-tile">
            <span className="plab-metric-label">Weight on {selectedPlanet.name}</span>
            <span className="plab-metric-val" style={{ color: '#ffc857' }}>
              {modifiedGravity.weightNewtons.toFixed(1)} N
            </span>
            <span className="plab-metric-sub">
              Feels like {modifiedGravity.earthEquivalentFeelKg.toFixed(1)} kg
            </span>
          </div>
          <div className="plab-metric-tile">
            <span className="plab-metric-label">Weight on Earth</span>
            <span className="plab-metric-val" style={{ color: '#4de1d2' }}>
              {earthWeightN.toFixed(1)} N
            </span>
            <span className="plab-metric-sub">Reference (9.81 m/s²)</span>
          </div>
        </div>

        <div className="plab-bar-compare">
          <div>
            <div className="plab-slider-top" style={{ fontSize: '0.82rem' }}>
              <span>Weight on {selectedPlanet.name}</span>
              <span style={{ color: '#ffc857' }}>{modifiedGravity.weightNewtons.toFixed(1)} N</span>
            </div>
            <div className="plab-bar-track">
              <div className="plab-bar-fill" style={{ width: `${planetPct}%`, background: 'linear-gradient(90deg, #ffc857, #ff9a3c)' }} />
            </div>
          </div>
          <div>
            <div className="plab-slider-top" style={{ fontSize: '0.82rem' }}>
              <span>Weight on Earth</span>
              <span style={{ color: '#4de1d2' }}>{earthWeightN.toFixed(1)} N</span>
            </div>
            <div className="plab-bar-track">
              <div className="plab-bar-fill" style={{ width: `${earthPct}%`, background: 'linear-gradient(90deg, #4de1d2, #38bdf8)' }} />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
