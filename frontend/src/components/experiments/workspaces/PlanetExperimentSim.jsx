import { useEffect, useMemo, useRef, useState } from 'react';
import { Globe, Orbit, Sparkles } from 'lucide-react';
import { PLANETS_DATA, SIMULATION_SPEEDS } from '../../../data/planetsData';
import { EARTH_STANDARD_GRAVITY, evaluateGravityExperiment } from '../../../simulation/gravity';
import { analyzeOrbitExperiment, AU_IN_METERS } from '../../../simulation/orbitalMechanics';
import {
  createInitialSimulationState,
  getDefaultExperimentParams,
  getVelocitySliderBounds,
  stepPlanetSimulation,
} from '../../../simulation/planetSimulation';
import PlanetOrbitCanvas from '../../PlanetOrbitCanvas';
import SimulationControls from '../SimulationControls';

const PLANET_COLORS = [
  { label: 'Cyan Ice', value: '#38bdf8' },
  { label: 'Golden Sun', value: '#fbbf24' },
  { label: 'Coral Mars', value: '#f97316' },
  { label: 'Emerald World', value: '#34d399' },
  { label: 'Cosmic Purple', value: '#c084fc' },
];

export default function PlanetExperimentSim({ workspaceType, onSummaryChange }) {
  const [selectedPlanetId, setSelectedPlanetId] = useState('earth');
  const basePlanet = useMemo(
    () => PLANETS_DATA.find((p) => p.id === selectedPlanetId) || PLANETS_DATA[2],
    [selectedPlanetId]
  );
  const originalParams = useMemo(() => getDefaultExperimentParams(basePlanet), [basePlanet]);

  // Gravity experiment state
  const [massFactor, setMassFactor] = useState(1);
  const [radiusFactor, setRadiusFactor] = useState(1);
  const [objectMassKg, setObjectMassKg] = useState(60);

  // Orbital speed experiment state
  const [speedFactor, setSpeedFactor] = useState(1);
  const [isPlaying, setIsPlaying] = useState(true);
  const [hasStarted, setHasStarted] = useState(true);
  const [simSpeed, setSimSpeed] = useState(1);

  // Custom planet builder state
  const [customName, setCustomName] = useState('Nova Terra');
  const [customColor, setCustomColor] = useState('#38bdf8');
  const [customMassEarth, setCustomMassEarth] = useState(1.2);
  const [customRadiusEarth, setCustomRadiusEarth] = useState(1.1);
  const [customDistAu, setCustomDistAu] = useState(1.0);
  const [customSpeedKms, setCustomSpeedKms] = useState(29.8);

  const earthBase = PLANETS_DATA[2];
  const earthMassKg = earthBase.metrics.massKg;
  const earthRadiusM = (earthBase.metrics.diameterKm * 1000) / 2;

  // Derived gravity experiment results
  const gravityParams = useMemo(
    () => ({
      massKg: originalParams.massKg * massFactor,
      radiusM: originalParams.radiusM * radiusFactor,
      personMassKg: objectMassKg,
    }),
    [originalParams, massFactor, radiusFactor, objectMassKg]
  );

  const gravityResult = useMemo(
    () => evaluateGravityExperiment(gravityParams),
    [gravityParams]
  );

  // Derived orbit params
  const orbitParams = useMemo(() => {
    const velocityMs = originalParams.velocityMs * speedFactor;
    return {
      ...originalParams,
      velocityMs,
    };
  }, [originalParams, speedFactor]);

  const [simState, setSimState] = useState(() => createInitialSimulationState(orbitParams));
  const orbitParamsRef = useRef(orbitParams);
  orbitParamsRef.current = orbitParams;
  const simSpeedRef = useRef(simSpeed);
  simSpeedRef.current = simSpeed;

  useEffect(() => {
    if (workspaceType !== 'planet-orbit') return;
    setSimState(createInitialSimulationState(orbitParams));
  }, [workspaceType, selectedPlanetId, speedFactor]);

  useEffect(() => {
    if (workspaceType !== 'planet-orbit' || !isPlaying) return undefined;
    let rafId = null;
    let lastTs = null;

    const tick = (ts) => {
      if (lastTs === null) lastTs = ts;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      setSimState((prev) =>
        stepPlanetSimulation(prev, orbitParamsRef.current, dt, simSpeedRef.current)
      );
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [workspaceType, isPlaying]);

  const orbitAnalysis = useMemo(
    () =>
      analyzeOrbitExperiment({
        distanceM: orbitParams.distanceM,
        velocityMs: orbitParams.velocityMs,
      }),
    [orbitParams]
  );

  const velocityBounds = useMemo(
    () => getVelocitySliderBounds(orbitParams.distanceM, orbitParams.velocityMs),
    [orbitParams.distanceM, orbitParams.velocityMs]
  );

  // Custom planet calculations
  const customMassKg = customMassEarth * earthMassKg;
  const customRadiusM = customRadiusEarth * earthRadiusM;
  const customDistM = customDistAu * AU_IN_METERS;
  const customVelocityMs = customSpeedKms * 1000;

  const customGravity = useMemo(
    () =>
      evaluateGravityExperiment({
        massKg: customMassKg,
        radiusM: customRadiusM,
        personMassKg: 60,
      }),
    [customMassKg, customRadiusM]
  );

  const customOrbit = useMemo(
    () =>
      analyzeOrbitExperiment({
        distanceM: customDistM,
        velocityMs: customVelocityMs,
      }),
    [customDistM, customVelocityMs]
  );

  // Notify parent summary
  useEffect(() => {
    if (!onSummaryChange) return;

    if (workspaceType === 'planet-gravity') {
      onSummaryChange({
        whatChanged: `${basePlanet.name} mass ×${massFactor.toFixed(1)}, radius ×${radiusFactor.toFixed(1)}, object mass ${objectMassKg} kg`,
        whatHappened: `Surface gravity is ${gravityResult.gravityMs2.toFixed(2)} m/s² (${gravityResult.earthRelativeG.toFixed(2)}× Earth). Your ${objectMassKg} kg object weighs ${Math.round(gravityResult.weightNewtons)} N.`,
        explanation:
          'Gravity follows g = GM / R². Increasing planet mass increases gravity, while increasing planet radius spreads gravity farther from the center and makes surface gravity weaker.',
        measurements: [
          { label: 'Surface Gravity', value: `${gravityResult.gravityMs2.toFixed(2)} m/s²` },
          { label: 'Object Weight', value: `${Math.round(gravityResult.weightNewtons)} N` },
          { label: 'Object Mass (Unchanged)', value: `${objectMassKg} kg` },
          { label: 'Compared to Earth', value: `${gravityResult.earthRelativeG.toFixed(2)}× g` },
        ],
      });
    } else if (workspaceType === 'planet-orbit') {
      const trajText =
        orbitAnalysis.trajectoryType === 'escape'
          ? 'Escape trajectory — moving too fast to stay bound to the Sun!'
          : orbitAnalysis.trajectoryType === 'circular'
            ? 'Nearly circular orbit around the Sun.'
            : orbitAnalysis.trajectoryType === 'inner-ellipse'
              ? 'Inward elliptical orbit — slower speed makes the planet dip closer to the Sun.'
              : 'Wide elliptical orbit — faster speed stretches the orbit outward.';

      onSummaryChange({
        whatChanged: `${basePlanet.name} orbital speed ×${speedFactor.toFixed(2)} (${(orbitParams.velocityMs / 1000).toFixed(1)} km/s)`,
        whatHappened: trajText,
        explanation:
          'Gravity pulls the planet inward while sideways speed carries it forward. At circular speed (v = √(GM/r)) they balance; slower or faster speeds create ellipses, and reaching escape speed breaks free.',
        measurements: [
          { label: 'Chosen Speed', value: `${(orbitParams.velocityMs / 1000).toFixed(1)} km/s` },
          { label: 'Circular Speed', value: `${(velocityBounds.circularSpeedMs / 1000).toFixed(1)} km/s` },
          { label: 'Orbit Shape', value: orbitAnalysis.trajectoryType },
          { label: 'Eccentricity', value: orbitAnalysis.eccentricity.toFixed(2) },
        ],
      });
    } else {
      onSummaryChange({
        whatChanged: `Custom planet "${customName || 'Unnamed'}" (${customMassEarth}× Earth mass, ${customRadiusEarth}× Earth radius, ${customSpeedKms} km/s)`,
        whatHappened: `Gravity is ${customGravity.gravityMs2.toFixed(2)} m/s² and orbit is ${customOrbit.isBound ? customOrbit.trajectoryType : 'escape trajectory'}.`,
        explanation:
          'Even custom worlds obey the exact same physics: g = GM/R² for surface gravity and orbital mechanics around the Sun.',
        measurements: [
          { label: 'Surface Gravity', value: `${customGravity.gravityMs2.toFixed(2)} m/s²` },
          { label: '60 kg Person Weight', value: `${Math.round(customGravity.weightNewtons)} N` },
          { label: 'Circular Orbit Speed', value: `${(customOrbit.circularSpeedMs / 1000).toFixed(1)} km/s` },
          { label: 'Orbit Status', value: customOrbit.isBound ? 'Bound Orbit' : 'Escapes Sun' },
        ],
      });
    }
  }, [
    workspaceType,
    basePlanet.name,
    massFactor,
    radiusFactor,
    objectMassKg,
    gravityResult,
    speedFactor,
    orbitParams.velocityMs,
    orbitAnalysis,
    velocityBounds.circularSpeedMs,
    customName,
    customMassEarth,
    customRadiusEarth,
    customSpeedKms,
    customGravity,
    customOrbit,
    onSummaryChange,
  ]);

  if (workspaceType === 'planet-gravity') {
    const visualRadiusPx = Math.max(34, Math.min(84, Math.round(54 * radiusFactor)));
    const feelKg = gravityResult.weightNewtons / EARTH_STANDARD_GRAVITY;

    return (
      <div className="exp-panel">
        <h2 className="exp-panel-title">
          <Globe size={18} color="#fbbf24" aria-hidden="true" />
          <span>Gravity Experiment Lab</span>
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.25rem', alignItems: 'center' }}>
          <div>
            <div className="exp-slider-field">
              <label htmlFor="exp-grav-planet" className="exp-slider-label">
                <span>Choose Starting Planet</span>
              </label>
              <select
                id="exp-grav-planet"
                className="exp-select"
                value={selectedPlanetId}
                onChange={(e) => {
                  setSelectedPlanetId(e.target.value);
                  setMassFactor(1);
                  setRadiusFactor(1);
                }}
              >
                {PLANETS_DATA.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.metrics.gravityMs2} m/s²)
                  </option>
                ))}
              </select>
            </div>

            <div className="exp-slider-field">
              <div className="exp-slider-label">
                <span>Planet Mass Multiplier</span>
                <span className="exp-slider-value">{massFactor.toFixed(1)}×</span>
              </div>
              <input
                type="range"
                className="exp-range"
                min="0.2"
                max="3.0"
                step="0.1"
                value={massFactor}
                onChange={(e) => setMassFactor(Number(e.target.value))}
              />
            </div>

            <div className="exp-slider-field">
              <div className="exp-slider-label">
                <span>Planet Radius Multiplier</span>
                <span className="exp-slider-value">{radiusFactor.toFixed(1)}×</span>
              </div>
              <input
                type="range"
                className="exp-range"
                min="0.5"
                max="2.0"
                step="0.1"
                value={radiusFactor}
                onChange={(e) => setRadiusFactor(Number(e.target.value))}
              />
            </div>

            <div className="exp-slider-field">
              <div className="exp-slider-label">
                <span>Object / Astronaut Mass</span>
                <span className="exp-slider-value">{objectMassKg} kg</span>
              </div>
              <input
                type="range"
                className="exp-range"
                min="10"
                max="150"
                step="5"
                value={objectMassKg}
                onChange={(e) => setObjectMassKg(Number(e.target.value))}
              />
            </div>

            <button
              type="button"
              className="exp-secondary-btn"
              onClick={() => {
                setMassFactor(1);
                setRadiusFactor(1);
                setObjectMassKg(60);
              }}
            >
              Reset Gravity Sliders
            </button>
          </div>

          <div style={{ textAlign: 'center', padding: '1rem', borderRadius: 18, background: 'rgba(30, 41, 59, 0.55)', border: '1px solid rgba(148,163,184,0.2)' }}>
            <svg viewBox="0 0 220 180" style={{ width: '100%', maxWidth: 230, height: 'auto' }} role="img" aria-label="Planet gravity visual">
              <circle cx="110" cy="95" r={visualRadiusPx} fill={basePlanet.visual.baseColor} />
              <circle cx="94" cy="78" r={visualRadiusPx * 0.28} fill={basePlanet.visual.highlightColor} opacity="0.35" />
              <text x="110" y="168" textAnchor="middle" fill="#e2e8f0" fontSize="13" fontWeight="700">
                {basePlanet.name} • {gravityResult.gravityMs2.toFixed(2)} m/s²
              </text>
            </svg>
            <p style={{ color: '#bae6fd', fontSize: '0.88rem', margin: '0.35rem 0 0' }}>
              A {objectMassKg} kg object feels like <strong>{feelKg.toFixed(1)} kg</strong> on Earth!
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (workspaceType === 'planet-orbit') {
    return (
      <div className="exp-panel">
        <h2 className="exp-panel-title">
          <Orbit size={18} color="#38bdf8" aria-hidden="true" />
          <span>Orbital Speed Simulator</span>
        </h2>

        <SimulationControls
          isPlaying={isPlaying}
          hasStarted={hasStarted}
          onTogglePlay={() => {
            setHasStarted(true);
            setIsPlaying((p) => !p);
          }}
          onReset={() => {
            setSpeedFactor(1);
            setSimState(createInitialSimulationState({ ...originalParams, velocityMs: originalParams.velocityMs }));
            setIsPlaying(true);
          }}
          speedOptions={SIMULATION_SPEEDS}
          speedMultiplier={simSpeed}
          onChangeSpeed={setSimSpeed}
        />

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.9rem', marginBottom: '1rem' }}>
          <div className="exp-slider-field" style={{ marginBottom: 0 }}>
            <label htmlFor="exp-orbit-planet" className="exp-slider-label">
              <span>Select Planet</span>
            </label>
            <select
              id="exp-orbit-planet"
              className="exp-select"
              value={selectedPlanetId}
              onChange={(e) => {
                setSelectedPlanetId(e.target.value);
                setSpeedFactor(1);
              }}
            >
              {PLANETS_DATA.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="exp-slider-field" style={{ marginBottom: 0 }}>
            <div className="exp-slider-label">
              <span>Orbital Speed Multiplier</span>
              <span className="exp-slider-value">
                {speedFactor.toFixed(2)}× ({(orbitParams.velocityMs / 1000).toFixed(1)} km/s)
              </span>
            </div>
            <input
              type="range"
              className="exp-range"
              min="0.55"
              max="1.5"
              step="0.05"
              value={speedFactor}
              onChange={(e) => setSpeedFactor(Number(e.target.value))}
            />
          </div>
        </div>

        <PlanetOrbitCanvas
          planet={basePlanet}
          params={orbitParams}
          originalParams={originalParams}
          simState={simState}
          orbitAnalysis={orbitAnalysis}
          isPlaying={isPlaying}
          onTogglePlay={() => setIsPlaying((p) => !p)}
          onResetOrbit={() => {
            setSpeedFactor(1);
            setSimState(createInitialSimulationState(originalParams));
          }}
          speedMultiplier={simSpeed}
          onChangeSpeed={setSimSpeed}
        />
      </div>
    );
  }

  // Build Your Own Planet
  const previewR = Math.max(24, Math.min(72, Math.round(42 * customRadiusEarth)));
  return (
    <div className="exp-panel">
      <h2 className="exp-panel-title">
        <Sparkles size={18} color="#34d399" aria-hidden="true" />
        <span>Build Your Own Planet</span>
      </h2>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '1.2rem', alignItems: 'center' }}>
        <div>
          <div className="exp-slider-field">
            <label htmlFor="custom-planet-name" className="exp-slider-label">
              <span>Planet Name</span>
            </label>
            <input
              id="custom-planet-name"
              type="text"
              maxLength={28}
              className="exp-select"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder="e.g. Nova Terra"
            />
          </div>

          <div className="exp-slider-field">
            <span className="exp-slider-label">Planet Color</span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
              {PLANET_COLORS.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => setCustomColor(c.value)}
                  aria-label={`Choose ${c.label}`}
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: '50%',
                    background: c.value,
                    border: customColor === c.value ? '3px solid #ffffff' : '2px solid rgba(148,163,184,0.35)',
                    cursor: 'pointer',
                  }}
                />
              ))}
            </div>
          </div>

          <div className="exp-slider-field">
            <div className="exp-slider-label">
              <span>Mass (Earth = 1.0)</span>
              <span className="exp-slider-value">{customMassEarth.toFixed(1)}× Earth</span>
            </div>
            <input
              type="range"
              className="exp-range"
              min="0.1"
              max="5.0"
              step="0.1"
              value={customMassEarth}
              onChange={(e) => setCustomMassEarth(Number(e.target.value))}
            />
          </div>

          <div className="exp-slider-field">
            <div className="exp-slider-label">
              <span>Radius (Earth = 1.0)</span>
              <span className="exp-slider-value">{customRadiusEarth.toFixed(1)}× Earth</span>
            </div>
            <input
              type="range"
              className="exp-range"
              min="0.4"
              max="2.2"
              step="0.1"
              value={customRadiusEarth}
              onChange={(e) => setCustomRadiusEarth(Number(e.target.value))}
            />
          </div>

          <div className="exp-slider-field">
            <div className="exp-slider-label">
              <span>Distance from Sun</span>
              <span className="exp-slider-value">{customDistAu.toFixed(1)} AU</span>
            </div>
            <input
              type="range"
              className="exp-range"
              min="0.4"
              max="3.0"
              step="0.1"
              value={customDistAu}
              onChange={(e) => setCustomDistAu(Number(e.target.value))}
            />
          </div>

          <div className="exp-slider-field">
            <div className="exp-slider-label">
              <span>Initial Orbital Speed</span>
              <span className="exp-slider-value">{customSpeedKms.toFixed(1)} km/s</span>
            </div>
            <input
              type="range"
              className="exp-range"
              min="10"
              max="55"
              step="0.5"
              value={customSpeedKms}
              onChange={(e) => setCustomSpeedKms(Number(e.target.value))}
            />
          </div>
        </div>

        <div style={{ textAlign: 'center', padding: '1rem', borderRadius: 18, background: 'rgba(30, 41, 59, 0.55)', border: '1px solid rgba(148,163,184,0.2)' }}>
          <svg viewBox="0 0 220 185" style={{ width: '100%', maxWidth: 230 }} role="img" aria-label="Custom planet preview">
            <circle cx="110" cy="88" r={previewR} fill={customColor} />
            <circle cx={110 - previewR * 0.28} cy={88 - previewR * 0.28} r={previewR * 0.25} fill="#ffffff" opacity="0.28" />
            <text x="110" y="168" textAnchor="middle" fill="#f8fafc" fontSize="13" fontWeight="700">
              {customName || 'New Planet'} ({customGravity.gravityMs2.toFixed(1)} m/s²)
            </text>
          </svg>
          <p style={{ color: '#94a3b8', fontSize: '0.82rem', margin: '0.3rem 0 0' }}>
            Visual size is illustrative. Circular speed at {customDistAu.toFixed(1)} AU is{' '}
            <strong>{(customOrbit.circularSpeedMs / 1000).toFixed(1)} km/s</strong>.
          </p>
        </div>
      </div>
    </div>
  );
}

