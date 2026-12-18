import { useEffect, useMemo, useRef, useState } from 'react';
import { Flame, Rocket } from 'lucide-react';
import { ROCKET_BODY_TYPES, ROCKET_PRESETS } from '../../../data/rocketsData';
import {
  createLaunchState,
  evaluateRocketPerformance,
  stepRocketLaunch,
} from '../../../simulation/rocketPhysics';
import RocketPreview from '../../RocketPreview';
import SimulationControls from '../SimulationControls';

const ROCKET_SIM_SPEEDS = [
  { id: '1x', label: '1x', multiplier: 1 },
  { id: '2x', label: '2x', multiplier: 2 },
  { id: '4x', label: '4x', multiplier: 4 },
];

export default function RocketExperimentSim({ workspaceType, onSummaryChange }) {
  const defaultPreset = ROCKET_PRESETS[1] || ROCKET_PRESETS[0];
  const [config, setConfig] = useState(() => ({
    ...defaultPreset,
    stages: workspaceType === 'rocket-stages' ? 2 : defaultPreset.stages,
  }));

  const bodySpec = useMemo(
    () => ROCKET_BODY_TYPES.find((b) => b.id === config.bodyTypeId) || ROCKET_BODY_TYPES[1],
    [config.bodyTypeId]
  );

  const performance = useMemo(() => evaluateRocketPerformance(config), [config]);
  const [launchState, setLaunchState] = useState(() => createLaunchState(config));
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [speedMultiplier, setSpeedMultiplier] = useState(2);

  const configRef = useRef(config);
  configRef.current = config;
  const speedRef = useRef(speedMultiplier);
  speedRef.current = speedMultiplier;

  const handleReset = (nextConfig = config) => {
    setIsPlaying(false);
    setHasStarted(false);
    setLaunchState(createLaunchState(nextConfig));
  };

  const handlePresetChange = (presetId) => {
    const preset = ROCKET_PRESETS.find((p) => p.id === presetId) || defaultPreset;
    const next = { ...preset };
    setConfig(next);
    handleReset(next);
  };

  const updateConfigField = (field, value) => {
    const next = { ...config, [field]: value };
    setConfig(next);
    handleReset(next);
  };

  useEffect(() => {
    if (!isPlaying) return undefined;
    let rafId = null;
    let lastTs = null;

    const tick = (ts) => {
      if (lastTs === null) lastTs = ts;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      setLaunchState((prev) => {
        if (prev.status === 'finished' || prev.status === 'failed') {
          setIsPlaying(false);
          return prev;
        }
        const flyingState = prev.status === 'ready' ? { ...prev, status: 'flying' } : prev;
        return stepRocketLaunch(flyingState, configRef.current, dt * speedRef.current * 4);
      });
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [isPlaying]);

  const altitudeKm = launchState.positionM / 1000;
  const progressPct = Math.min(100, Math.round((launchState.positionM / 100_000) * 100));

  useEffect(() => {
    if (!onSummaryChange) return;

    const statusLine =
      launchState.status === 'finished'
        ? launchState.outcome
        : isPlaying
          ? `Climbing! Active Stage ${launchState.currentStage} of ${config.stages}`
          : `Ready on launchpad (${performance.readiness.status})`;

    onSummaryChange({
      whatChanged: `Fuel ${config.fuelCapacityKg.toLocaleString()} kg, Payload ${config.payloadMassKg.toLocaleString()} kg, ${config.stages} stage(s), Thrust ${config.engineThrustKn.toLocaleString()} kN`,
      whatHappened: `${statusLine}. Altitude: ${altitudeKm.toFixed(1)} km, Speed: ${Math.round(launchState.velocityMs)} m/s.`,
      explanation:
        workspaceType === 'rocket-stages'
          ? 'Dropping an empty stage removes heavy dead weight so the upper engine accelerates the remaining rocket faster. Note: reaching 100 km vertical altitude does not automatically create a stable orbit—orbit also requires ~7.8 km/s sideways speed!'
          : 'A rocket lifts off when engine thrust is greater than gravity pull (TWR > 1.0). Carrying more fuel gives longer burn time, while heavier payload lowers acceleration.',
      measurements: [
        { label: 'Altitude', value: `${altitudeKm.toFixed(1)} km` },
        { label: 'Speed', value: `${Math.round(launchState.velocityMs)} m/s` },
        { label: 'Fuel Left', value: `${Math.round(launchState.remainingFuelKg).toLocaleString()} kg` },
        { label: 'Liftoff TWR', value: performance.metrics.twr.toFixed(2) },
      ],
    });
  }, [
    config.fuelCapacityKg,
    config.payloadMassKg,
    config.stages,
    config.engineThrustKn,
    launchState.status,
    launchState.outcome,
    launchState.currentStage,
    launchState.velocityMs,
    launchState.remainingFuelKg,
    isPlaying,
    altitudeKm,
    performance.readiness.status,
    performance.metrics.twr,
    workspaceType,
    onSummaryChange,
  ]);

  return (
    <div className="exp-panel">
      <h2 className="exp-panel-title">
        <Rocket size={18} color="#34d399" aria-hidden="true" />
        <span>
          {workspaceType === 'rocket-stages'
            ? 'Multi-Stage Rocket Experiment'
            : 'Fuel & Rocket Launch Lab'}
        </span>
      </h2>

      <SimulationControls
        isPlaying={isPlaying}
        hasStarted={hasStarted}
        playLabel="Launch Rocket"
        onTogglePlay={() => {
          if (!performance.validation.isValid) return;
          setHasStarted(true);
          setIsPlaying((p) => !p);
        }}
        onReset={() => handleReset(config)}
        speedOptions={ROCKET_SIM_SPEEDS}
        speedMultiplier={speedMultiplier}
        onChangeSpeed={setSpeedMultiplier}
      />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.1rem', alignItems: 'start' }}>
        <div>
          <div className="exp-slider-field">
            <label htmlFor="exp-rocket-preset" className="exp-slider-label">
              <span>Rocket Preset</span>
            </label>
            <select
              id="exp-rocket-preset"
              className="exp-select"
              value={ROCKET_PRESETS.some((p) => p.name === config.name) ? ROCKET_PRESETS.find((p) => p.name === config.name)?.id : ''}
              onChange={(e) => handlePresetChange(e.target.value)}
            >
              {ROCKET_PRESETS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="exp-slider-field">
            <div className="exp-slider-label">
              <span>Fuel Capacity</span>
              <span className="exp-slider-value">{config.fuelCapacityKg.toLocaleString()} kg</span>
            </div>
            <input
              type="range"
              className="exp-range"
              min={5000}
              max={bodySpec.maxFuelCapacityKg}
              step={1000}
              value={Math.min(config.fuelCapacityKg, bodySpec.maxFuelCapacityKg)}
              onChange={(e) => updateConfigField('fuelCapacityKg', Number(e.target.value))}
            />
          </div>

          <div className="exp-slider-field">
            <div className="exp-slider-label">
              <span>Payload Mass</span>
              <span className="exp-slider-value">{config.payloadMassKg.toLocaleString()} kg</span>
            </div>
            <input
              type="range"
              className="exp-range"
              min={200}
              max={bodySpec.maxPayloadKg}
              step={200}
              value={Math.min(config.payloadMassKg, bodySpec.maxPayloadKg)}
              onChange={(e) => updateConfigField('payloadMassKg', Number(e.target.value))}
            />
          </div>

          <div className="exp-slider-field">
            <span className="exp-slider-label">Number of Rocket Stages (1–3)</span>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              {[1, 2, 3].map((stageCount) => (
                <button
                  key={stageCount}
                  type="button"
                  className={`exp-speed-pill ${config.stages === stageCount ? 'is-active' : ''}`}
                  onClick={() => updateConfigField('stages', stageCount)}
                >
                  {stageCount} {stageCount === 1 ? 'Stage' : 'Stages'}
                </button>
              ))}
            </div>
          </div>

          <div style={{ padding: '0.75rem 0.9rem', borderRadius: 14, background: 'rgba(30, 41, 59, 0.72)', border: '1px solid rgba(56, 189, 248, 0.25)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', fontWeight: 700, color: '#bae6fd', marginBottom: '0.35rem' }}>
              <span>Ascent Progress (100 km Kármán Line)</span>
              <span>{progressPct}%</span>
            </div>
            <div style={{ height: 10, borderRadius: 999, background: 'rgba(15, 23, 42, 0.85)', overflow: 'hidden' }}>
              <div style={{ width: `${progressPct}%`, height: '100%', background: 'linear-gradient(90deg, #22d3ee, #34d399)', transition: 'width 0.15s ease' }} />
            </div>
            {launchState.separationNotice && (
              <p style={{ margin: '0.55rem 0 0', color: '#fde047', fontSize: '0.85rem', fontWeight: 700 }}>
                <Flame size={14} style={{ verticalAlign: 'text-bottom', marginRight: 4 }} aria-hidden="true" />
                {launchState.separationNotice}
              </p>
            )}
            <p style={{ margin: '0.5rem 0 0', color: '#94a3b8', fontSize: '0.78rem' }}>
              Scientific note: Reaching 100 km altitude is a vertical suborbital climb, not a stable orbit.
            </p>
          </div>
        </div>

        <div>
          <RocketPreview config={config} performance={performance} />
        </div>
      </div>
    </div>
  );
}

