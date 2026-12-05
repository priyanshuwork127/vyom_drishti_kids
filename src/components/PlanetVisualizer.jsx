import { useEffect, useRef } from 'react';
import { Gauge, Info, Pause, Play, RotateCcw } from 'lucide-react';
import { SIMULATION_SPEEDS } from '../data/planetsData';
import { PlanetSphere } from './PlanetArt';
import './PlanetVisualizer.css';

export default function PlanetVisualizer({
  planet,
  isPlaying,
  onTogglePlay,
  speedMultiplier,
  onChangeSpeed,
}) {
  const surfaceRef = useRef(null);
  const offsetRef = useRef(0);

  // Reset surface position when switching planets
  useEffect(() => {
    offsetRef.current = 0;
    if (surfaceRef.current) {
      surfaceRef.current.style.transform = 'translateX(0%)';
    }
  }, [planet.id]);

  // Lightweight requestAnimationFrame loop for smooth continuous rotation without React re-renders
  useEffect(() => {
    if (!isPlaying) return undefined;

    let animationFrameId = null;
    let lastTimestamp = null;
    const isRetrograde = planet.metrics.rotationDirection === 'retrograde';
    const basePctPerSecond = 8 * planet.visual.spinVisualRate;

    const tick = (timestamp) => {
      if (lastTimestamp === null) {
        lastTimestamp = timestamp;
      }
      const deltaSeconds = Math.min((timestamp - lastTimestamp) / 1000, 0.1);
      lastTimestamp = timestamp;

      const step = basePctPerSecond * speedMultiplier * deltaSeconds;
      if (isRetrograde) {
        offsetRef.current += step;
        if (offsetRef.current >= 0) {
          offsetRef.current -= 50;
        }
      } else {
        offsetRef.current -= step;
        if (offsetRef.current <= -50) {
          offsetRef.current += 50;
        }
      }

      if (surfaceRef.current) {
        surfaceRef.current.style.transform = `translateX(${offsetRef.current.toFixed(3)}%)`;
      }

      animationFrameId = window.requestAnimationFrame(tick);
    };

    animationFrameId = window.requestAnimationFrame(tick);
    return () => {
      if (animationFrameId !== null) {
        window.cancelAnimationFrame(animationFrameId);
      }
    };
  }, [isPlaying, speedMultiplier, planet.id, planet.metrics.rotationDirection, planet.visual.spinVisualRate]);

  const handleResetSpin = () => {
    offsetRef.current = 0;
    if (surfaceRef.current) {
      surfaceRef.current.style.transform = 'translateX(0%)';
    }
  };

  // Subtle illustrative tilt (clamped for Uranus's dramatic tilt so it stays playful and clear)
  const displayTilt =
    planet.id === 'uranus' ? 18 : Math.min(planet.visual.axialTiltDeg, 26);

  return (
    <section className="visualizer-card" aria-label={`${planet.name} interactive rotation viewer`}>
      <div className="visualizer-top-badges">
        <span
          className="visualizer-scale-badge"
          title="Planet visual sizes in this viewer are adjusted so every planet is easy to see and not drawn to true astronomical scale."
        >
          <Info size={14} aria-hidden="true" />
          <span>Illustrative Size • Not to actual scale</span>
        </span>

        <span className="visualizer-status-badge" aria-live="polite">
          <span
            className={`visualizer-status-dot ${isPlaying ? '' : 'is-paused'}`}
            aria-hidden="true"
          />
          <span>
            {isPlaying ? `Spinning (${speedMultiplier}×)` : 'Paused'}
          </span>
        </span>
      </div>

      <div className="visualizer-stage">
        <div
          className="visualizer-planet-tilt"
          style={{ transform: `rotate(${displayTilt * 0.35}deg)` }}
        >
          <PlanetSphere
            planet={planet}
            size={planet.visual.illustrativeSizePx}
            surfaceRef={surfaceRef}
          />
        </div>

        <div className="visualizer-meta-pills">
          <span className="visualizer-meta-pill">
            Spin: {planet.metrics.rotationDirection === 'retrograde' ? 'Backward (Retrograde)' : 'Forward (Prograde)'}
          </span>
          <span className="visualizer-meta-pill">
            Axial Tilt: {planet.visual.axialTiltDeg}°
          </span>
          <span className="visualizer-meta-pill">
            Known Moons: {planet.visual.moonsCount}
          </span>
        </div>
      </div>

      <div className="visualizer-controls">
        <div className="visualizer-primary-controls">
          <button
            type="button"
            className="btn-sim-toggle"
            onClick={onTogglePlay}
            aria-pressed={isPlaying}
          >
            {isPlaying ? (
              <>
                <Pause size={18} aria-hidden="true" />
                <span>Pause Rotation</span>
              </>
            ) : (
              <>
                <Play size={18} aria-hidden="true" />
                <span>Play Rotation</span>
              </>
            )}
          </button>

          <button
            type="button"
            className="btn-sim-reset"
            onClick={handleResetSpin}
            aria-label={`Reset ${planet.name} rotation position`}
          >
            <RotateCcw size={15} aria-hidden="true" />
            <span>Reset View</span>
          </button>
        </div>

        <div className="speed-controls-group">
          <span className="speed-label">
            <Gauge size={16} color="#22d3ee" aria-hidden="true" />
            <span>Simulation Speed:</span>
          </span>

          <div className="speed-buttons" role="group" aria-label="Simulation speed controls">
            {SIMULATION_SPEEDS.map((speed) => {
              const isActive = speedMultiplier === speed.multiplier;
              return (
                <button
                  key={speed.id}
                  type="button"
                  className={`speed-btn ${isActive ? 'is-active' : ''}`}
                  onClick={() => onChangeSpeed(speed.multiplier)}
                  aria-pressed={isActive}
                >
                  {speed.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
