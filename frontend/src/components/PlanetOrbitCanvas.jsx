import { Gauge, Info, Pause, Play, RotateCcw } from 'lucide-react';
import { SIMULATION_SPEEDS } from '../data/planetsData';
import { AU_IN_METERS, SECONDS_PER_DAY, samplePredictedOrbitPoints } from '../simulation/orbitalMechanics';
import './PlanetOrbitCanvas.css';

const VIEWBOX_SIZE = 420;
const CENTER = VIEWBOX_SIZE / 2;
const MAX_VIEW_RADIUS_PX = 175;

function getTrajectoryLabel(orbitAnalysis) {
  switch (orbitAnalysis.trajectoryType) {
    case 'circular':
      return 'Circular Orbit';
    case 'inner-ellipse':
      return 'Inward Elliptical Orbit';
    case 'outer-ellipse':
      return 'Wide Elliptical Orbit';
    case 'escape':
      return 'Escape Trajectory';
    default:
      return 'Simulated Orbit';
  }
}

export default function PlanetOrbitCanvas({
  planet,
  params,
  originalParams,
  simState,
  orbitAnalysis,
  isPlaying,
  onTogglePlay,
  onResetOrbit,
  speedMultiplier,
  onChangeSpeed,
}) {
  const predictedPoints = samplePredictedOrbitPoints({
    distanceM: params.distanceM,
    velocityMs: params.velocityMs,
  });

  // Choose scale so the whole predicted orbit (or at least 2.2x distance for escape) fits comfortably
  let maxExtentM = Math.max(params.distanceM, originalParams.distanceM) * 1.15;
  for (const pt of predictedPoints) {
    maxExtentM = Math.max(maxExtentM, Math.hypot(pt.xM, pt.yM) * 1.12);
  }
  maxExtentM = Math.min(maxExtentM, params.distanceM * 2.9);

  const scale = MAX_VIEW_RADIUS_PX / maxExtentM;
  const toSvgX = (xM) => CENTER + xM * scale;
  const toSvgY = (yM) => CENTER - yM * scale; // +y up in SVG space

  const predictedPathD = predictedPoints
    .map((pt, index) => `${index === 0 ? 'M' : 'L'} ${toSvgX(pt.xM).toFixed(1)} ${toSvgY(pt.yM).toFixed(1)}`)
    .join(' ');

  const trailPathD = simState.trailPoints
    .map((pt, index) => `${index === 0 ? 'M' : 'L'} ${toSvgX(pt.xM).toFixed(1)} ${toSvgY(pt.yM).toFixed(1)}`)
    .join(' ');

  const planetX = toSvgX(simState.xM);
  const planetY = toSvgY(simState.yM);

  const liveSpeedMs = Math.hypot(simState.vxMs, simState.vyMs);
  const liveDistanceM = Math.hypot(simState.xM, simState.yM);
  const elapsedDays = simState.elapsedSeconds / SECONDS_PER_DAY;

  // Velocity direction unit vector for the arrow (SVG y is inverted relative to physics +y)
  const arrowLen = 28;
  const vxNorm = liveSpeedMs > 0 ? simState.vxMs / liveSpeedMs : 0;
  const vyNorm = liveSpeedMs > 0 ? simState.vyMs / liveSpeedMs : 1;
  const arrowTipX = planetX + vxNorm * arrowLen;
  const arrowTipY = planetY - vyNorm * arrowLen;

  const originalOrbitRadiusPx = originalParams.distanceM * scale;
  const planetMarkerRadius = Math.max(
    8,
    Math.min(18, Math.round(11 * Math.cbrt(params.radiusM / originalParams.radiusM)))
  );

  const trajectoryLabel = getTrajectoryLabel(orbitAnalysis);

  return (
    <section
      className="orbit-canvas-card"
      aria-label={`2D simplified orbital simulation for ${planet.name}`}
    >
      <div className="orbit-canvas-top">
        <span className="orbit-sim-pill">
          <Info size={14} aria-hidden="true" />
          <span>Simplified 2D Simulation • Illustrative Scale</span>
        </span>

        <span
          className={`orbit-state-pill ${orbitAnalysis.trajectoryType === 'escape' ? 'is-escape' : ''}`}
          aria-live="polite"
        >
          <span>{trajectoryLabel}</span>
        </span>
      </div>

      <div className="orbit-stage-box">
        <svg
          viewBox={`0 0 ${VIEWBOX_SIZE} ${VIEWBOX_SIZE}`}
          className="orbit-2d-svg"
          role="img"
          aria-label={`2D Sun and ${planet.name} orbit path showing ${trajectoryLabel}`}
        >
          <defs>
            <radialGradient id="planetLabSunGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fef08a" stopOpacity="1" />
              <stop offset="45%" stopColor="#f59e0b" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
            </radialGradient>
            <marker
              id="velocityArrowHead"
              markerWidth="7"
              markerHeight="7"
              refX="5"
              refY="3.5"
              orient="auto"
            >
              <polygon points="0 0, 7 3.5, 0 7" fill="#67e8f9" />
            </marker>
          </defs>

          {/* Subtle background stars */}
          <circle cx="44" cy="48" r="2" fill="#fde047" opacity="0.8" />
          <circle cx="370" cy="60" r="1.8" fill="#67e8f9" opacity="0.75" />
          <circle cx="52" cy="368" r="1.8" fill="#c084fc" opacity="0.75" />
          <circle cx="364" cy="356" r="2.2" fill="#fde047" opacity="0.8" />

          {/* Original planet circular reference orbit */}
          <circle
            cx={CENTER}
            cy={CENTER}
            r={originalOrbitRadiusPx}
            fill="none"
            stroke="rgba(148, 179, 255, 0.28)"
            strokeWidth="1.5"
            strokeDasharray="3 5"
          />

          {/* Predicted modified trajectory */}
          {predictedPathD && (
            <path
              d={predictedPathD}
              fill="none"
              stroke="rgba(250, 204, 21, 0.45)"
              strokeWidth="2"
              strokeDasharray="6 5"
            />
          )}

          {/* Live trail from simulation state */}
          {trailPathD && (
            <path
              d={trailPathD}
              fill="none"
              stroke="#38bdf8"
              strokeWidth="3"
              strokeLinecap="round"
              strokeOpacity="0.82"
            />
          )}

          {/* Sun at focus */}
          <circle cx={CENTER} cy={CENTER} r="32" fill="url(#planetLabSunGlow)" />
          <circle cx={CENTER} cy={CENTER} r="15" fill="#fde047" stroke="#fb923c" strokeWidth="2.5" />
          <text
            x={CENTER}
            y={CENTER + 31}
            textAnchor="middle"
            fill="#fef08a"
            fontSize="11"
            fontWeight="800"
            fontFamily="Nunito, sans-serif"
          >
            Sun
          </text>

          {/* Velocity direction arrow */}
          {!simState.escaped && liveSpeedMs > 0 && (
            <line
              x1={planetX}
              y1={planetY}
              x2={arrowTipX}
              y2={arrowTipY}
              stroke="#67e8f9"
              strokeWidth="2.5"
              strokeLinecap="round"
              markerEnd="url(#velocityArrowHead)"
            />
          )}

          {/* Planet body */}
          <g transform={`translate(${planetX}, ${planetY})`}>
            {planet.visual.hasRings && (
              <ellipse
                cx="0"
                cy="0"
                rx={planetMarkerRadius * 1.65}
                ry={planetMarkerRadius * 0.55}
                transform="rotate(-18)"
                fill="none"
                stroke={planet.visual.ringColor || '#fde68a'}
                strokeWidth="2.5"
              />
            )}
            <circle
              cx="0"
              cy="0"
              r={planetMarkerRadius}
              fill={planet.visual.baseColor}
              stroke="#ffffff"
              strokeWidth="2"
            />
            <text
              x="0"
              y={planetMarkerRadius + 14}
              textAnchor="middle"
              fill="#ffffff"
              fontSize="11"
              fontWeight="800"
              fontFamily="Nunito, sans-serif"
            >
              {planet.name}
            </text>
          </g>
        </svg>

        <div className="orbit-live-strip" aria-label="Live simulation telemetry">
          <div className="orbit-live-item">
            <span className="orbit-live-label">Current Distance</span>
            <span className="orbit-live-val">
              {(liveDistanceM / AU_IN_METERS).toFixed(2)} AU
            </span>
          </div>
          <div className="orbit-live-item">
            <span className="orbit-live-label">Current Speed</span>
            <span className="orbit-live-val">
              {(liveSpeedMs / 1000).toFixed(2)} km/s
            </span>
          </div>
          <div className="orbit-live-item">
            <span className="orbit-live-label">Sim Time / Loops</span>
            <span className="orbit-live-val">
              {elapsedDays < 1000
                ? `${elapsedDays.toFixed(0)} d`
                : `${(elapsedDays / 365.25).toFixed(2)} yr`}{' '}
              • {simState.orbitsCompleted}
            </span>
          </div>
        </div>

        {(simState.escaped || simState.sunGrazing) && (
          <div className="orbit-alert-banner" role="status">
            {simState.escaped
              ? `${planet.name} reached escape speed and flew out of this solar system view! Press Reset Orbit to try again.`
              : `${planet.name} swooped super close to the Sun! Press Reset Orbit or increase velocity.`}
          </div>
        )}
      </div>

      <div className="orbit-controls-footer">
        <div className="orbit-btn-row">
          <button
            type="button"
            className="btn-sim-toggle"
            onClick={onTogglePlay}
            aria-pressed={isPlaying}
          >
            {isPlaying ? (
              <>
                <Pause size={18} aria-hidden="true" />
                <span>Pause Orbit</span>
              </>
            ) : (
              <>
                <Play size={18} aria-hidden="true" />
                <span>Play Orbit</span>
              </>
            )}
          </button>

          <button
            type="button"
            className="btn-sim-reset"
            onClick={onResetOrbit}
          >
            <RotateCcw size={15} aria-hidden="true" />
            <span>Reset Orbit</span>
          </button>
        </div>

        <div className="orbit-speed-bar">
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

