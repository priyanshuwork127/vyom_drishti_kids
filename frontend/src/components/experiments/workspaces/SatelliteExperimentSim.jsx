import { useEffect, useMemo, useState } from 'react';
import { Satellite } from 'lucide-react';
import {
  EARTH_RADIUS_KM,
  SATELLITES_DATA,
  SATELLITE_SIMULATION_SPEEDS,
} from '../../../data/satellitesData';
import {
  calculateCircularOrbitalPeriod,
  calculateCircularOrbitalSpeed,
} from '../../../simulation/orbitalMechanics';
import { computeOrbitState } from '../../../utils/orbitalSimulation';
import EarthOrbitVisualizer from '../../EarthOrbitVisualizer';
import SimulationControls from '../SimulationControls';

const EARTH_MASS_KG = 5.9722e24;

export default function SatelliteExperimentSim({ workspaceType, onSummaryChange }) {
  const [presetId, setPresetId] = useState('iss');
  const baseSat = useMemo(
    () => SATELLITES_DATA.find((s) => s.id === presetId) || SATELLITES_DATA[0],
    [presetId]
  );

  const [altitudeKm, setAltitudeKm] = useState(baseSat.metrics.altitudeKm);
  const [orbitTiltDeg, setOrbitTiltDeg] = useState(baseSat.simulation.orbitTiltDeg);
  const [altitudeVariationKm, setAltitudeVariationKm] = useState(baseSat.metrics.altitudeVariationKm);
  const [isPlaying, setIsPlaying] = useState(true);
  const [hasStarted, setHasStarted] = useState(true);
  const [speedMultiplier, setSpeedMultiplier] = useState(1);
  const [simTimeMinutes, setSimTimeMinutes] = useState(0);

  const handleSelectPreset = (id) => {
    const found = SATELLITES_DATA.find((s) => s.id === id) || SATELLITES_DATA[0];
    setPresetId(id);
    setAltitudeKm(found.metrics.altitudeKm);
    setOrbitTiltDeg(found.simulation.orbitTiltDeg);
    setAltitudeVariationKm(found.metrics.altitudeVariationKm);
    setSimTimeMinutes(0);
  };

  // Compute physical orbital speed and period around Earth using existing orbitalMechanics.js
  const orbitRadiusM = (EARTH_RADIUS_KM + altitudeKm) * 1000;
  const orbitalSpeedMs = useMemo(
    () => calculateCircularOrbitalSpeed(orbitRadiusM, EARTH_MASS_KG),
    [orbitRadiusM]
  );
  const orbitalPeriodMin = useMemo(
    () => calculateCircularOrbitalPeriod(orbitRadiusM, EARTH_MASS_KG) / 60,
    [orbitRadiusM]
  );

  // Scale visual radius smoothly between 86 px and 166 px
  const visualRadius = useMemo(() => {
    const ratio = Math.min(1, Math.max(0, (altitudeKm - 200) / (35800 - 200)));
    return Math.round(88 + Math.sqrt(ratio) * 76);
  }, [altitudeKm]);

  const dynamicSatellite = useMemo(
    () => ({
      ...baseSat,
      metrics: {
        ...baseSat.metrics,
        altitudeKm,
        altitudeVariationKm,
        orbitalPeriodMin: Number(orbitalPeriodMin.toFixed(1)),
      },
      simulation: {
        ...baseSat.simulation,
        orbitTiltDeg,
        visualOrbitRadiusX: visualRadius,
        visualOrbitRadiusY: Math.round(visualRadius * 0.84),
        baseSimMinutesPerSec: Math.max(1.8, orbitalPeriodMin / 45),
      },
    }),
    [baseSat, altitudeKm, altitudeVariationKm, orbitalPeriodMin, orbitTiltDeg, visualRadius]
  );

  useEffect(() => {
    if (!isPlaying) return undefined;
    let rafId = null;
    let lastTs = null;

    const tick = (ts) => {
      if (lastTs === null) lastTs = ts;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      setSimTimeMinutes(
        (prev) => prev + dt * dynamicSatellite.simulation.baseSimMinutesPerSec * speedMultiplier
      );
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [isPlaying, speedMultiplier, dynamicSatellite.simulation.baseSimMinutesPerSec]);

  const orbitState = useMemo(
    () => computeOrbitState(dynamicSatellite, simTimeMinutes),
    [dynamicSatellite, simTimeMinutes]
  );

  useEffect(() => {
    if (!onSummaryChange) return;
    onSummaryChange({
      whatChanged: `${baseSat.shortName} altitude set to ${altitudeKm.toLocaleString()} km${
        workspaceType === 'satellite-design' ? `, orbit tilt ${orbitTiltDeg}°` : ''
      }`,
      whatHappened: `Orbital speed is ${(orbitalSpeedMs / 1000).toFixed(2)} km/s and one full orbit takes ${orbitalPeriodMin.toFixed(1)} minutes.`,
      explanation:
        'Higher orbits are farther from Earth, where Earth’s gravity is weaker. So higher satellites move slower and take much longer to complete each trip around Earth.',
      measurements: [
        { label: 'Altitude', value: `${orbitState.altitudeKm.toLocaleString()} km` },
        { label: 'Orbital Speed', value: `${(orbitalSpeedMs / 1000).toFixed(2)} km/s` },
        { label: 'Orbital Period', value: `${orbitalPeriodMin.toFixed(1)} min` },
        { label: 'Orbit Angle', value: `${orbitState.angleDeg}°` },
      ],
    });
  }, [
    baseSat.shortName,
    altitudeKm,
    workspaceType,
    orbitTiltDeg,
    orbitalSpeedMs,
    orbitalPeriodMin,
    orbitState.altitudeKm,
    orbitState.angleDeg,
    onSummaryChange,
  ]);

  return (
    <div className="exp-panel">
      <h2 className="exp-panel-title">
        <Satellite size={18} color="#38bdf8" aria-hidden="true" />
        <span>
          {workspaceType === 'satellite-design'
            ? 'Design a Satellite Orbit'
            : 'Satellite Altitude Experiment'}
        </span>
      </h2>

      <SimulationControls
        isPlaying={isPlaying}
        hasStarted={hasStarted}
        onTogglePlay={() => {
          setHasStarted(true);
          setIsPlaying((p) => !p);
        }}
        onReset={() => {
          handleSelectPreset(presetId);
          setIsPlaying(true);
        }}
        speedOptions={SATELLITE_SIMULATION_SPEEDS}
        speedMultiplier={speedMultiplier}
        onChangeSpeed={setSpeedMultiplier}
      />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '0.9rem', marginBottom: '1rem' }}>
        <div className="exp-slider-field" style={{ marginBottom: 0 }}>
          <label htmlFor="exp-sat-preset" className="exp-slider-label">
            <span>Satellite Preset</span>
          </label>
          <select
            id="exp-sat-preset"
            className="exp-select"
            value={presetId}
            onChange={(e) => handleSelectPreset(e.target.value)}
          >
            {SATELLITES_DATA.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div className="exp-slider-field" style={{ marginBottom: 0 }}>
          <div className="exp-slider-label">
            <span>Satellite Altitude</span>
            <span className="exp-slider-value">{altitudeKm.toLocaleString()} km</span>
          </div>
          <input
            type="range"
            className="exp-range"
            min="250"
            max="35786"
            step="50"
            value={altitudeKm}
            onChange={(e) => setAltitudeKm(Number(e.target.value))}
          />
        </div>

        {workspaceType === 'satellite-design' && (
          <>
            <div className="exp-slider-field" style={{ marginBottom: 0 }}>
              <div className="exp-slider-label">
                <span>Orbit Tilt Angle</span>
                <span className="exp-slider-value">{orbitTiltDeg}°</span>
              </div>
              <input
                type="range"
                className="exp-range"
                min="-45"
                max="45"
                step="1"
                value={orbitTiltDeg}
                onChange={(e) => setOrbitTiltDeg(Number(e.target.value))}
              />
            </div>

            <div className="exp-slider-field" style={{ marginBottom: 0 }}>
              <div className="exp-slider-label">
                <span>Altitude Variation</span>
                <span className="exp-slider-value">±{altitudeVariationKm} km</span>
              </div>
              <input
                type="range"
                className="exp-range"
                min="0"
                max="300"
                step="10"
                value={altitudeVariationKm}
                onChange={(e) => setAltitudeVariationKm(Number(e.target.value))}
              />
            </div>
          </>
        )}
      </div>

      <EarthOrbitVisualizer
        satellite={dynamicSatellite}
        orbitState={orbitState}
        isPlaying={isPlaying}
        onTogglePlay={() => setIsPlaying((p) => !p)}
        speedMultiplier={speedMultiplier}
        onChangeSpeed={setSpeedMultiplier}
        onResetSimulation={() => setSimTimeMinutes(0)}
      />
    </div>
  );
}

