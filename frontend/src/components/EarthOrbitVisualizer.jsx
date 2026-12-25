import { ArrowUpFromLine, Clock, Compass, Gauge, Info, Pause, Play, RefreshCw, RotateCcw } from 'lucide-react';
import { SATELLITE_SIMULATION_SPEEDS } from '../data/satellitesData';
import {
  EARTH_VISUAL_RADIUS,
  ORBIT_CANVAS_SIZE,
  ORBIT_CENTER,
} from '../utils/orbitalSimulation';
import './EarthOrbitVisualizer.css';

export default function EarthOrbitVisualizer({
  satellite,
  orbitState,
  isPlaying,
  onTogglePlay,
  speedMultiplier,
  onChangeSpeed,
  onResetSimulation,
  showControls = true,
}) {
  const { simulation } = satellite;
  const { x, y, angleDeg, simTimeMinutes, orbitsCompleted, altitudeKm } = orbitState;

  return (
    <section
      className="orbit-visualizer-card"
      aria-label={`Simulated Earth orbit visualization for ${satellite.name}`}
    >
      <div className="orbit-top-badges">
        <span className="sim-data-badge">
          <span>Orbit Simulation • {satellite.shortName}</span>
        </span>

        <span className="orbit-live-readout" aria-live="polite">
          <span
            className={`orbit-status-dot ${isPlaying ? '' : 'is-paused'}`}
            aria-hidden="true"
          />
          <span>
            {isPlaying ? `Orbiting (${speedMultiplier}x)` : 'Paused'}
          </span>
        </span>
      </div>

      <div className="orbit-stage-wrap">
        <svg
          viewBox={`0 0 ${ORBIT_CANVAS_SIZE} ${ORBIT_CANVAS_SIZE}`}
          className="orbit-svg"
          role="img"
          aria-label={`Earth in the center with ${satellite.name} traveling along its simulated orbit path`}
        >
          <defs>
            <radialGradient id="satLabEarthGlow" cx="50%" cy="50%" r="50%">
              <stop offset="65%" stopColor="#38bdf8" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="satLabEarthOcean" cx="35%" cy="30%" r="72%">
              <stop offset="0%" stopColor="#67e8f9" />
              <stop offset="55%" stopColor="#0284c7" />
              <stop offset="100%" stopColor="#1e3a8a" />
            </radialGradient>
            <clipPath id="satLabEarthClip">
              <circle cx={ORBIT_CENTER} cy={ORBIT_CENTER} r={EARTH_VISUAL_RADIUS} />
            </clipPath>
          </defs>

          {/* Background stars */}
          <circle cx="48" cy="54" r="2.2" fill="#fde047" opacity="0.85" />
          <circle cx="348" cy="70" r="2" fill="#a5f3fc" opacity="0.8" />
          <circle cx="64" cy="342" r="2" fill="#c084fc" opacity="0.75" />
          <circle cx="332" cy="336" r="2.5" fill="#fde047" opacity="0.85" />
          <circle cx="195" cy="24" r="1.8" fill="#ffffff" opacity="0.7" />

          {/* Tilted orbital path */}
          <ellipse
            cx={ORBIT_CENTER}
            cy={ORBIT_CENTER}
            rx={simulation.visualOrbitRadiusX}
            ry={simulation.visualOrbitRadiusY}
            transform={`rotate(${simulation.orbitTiltDeg} ${ORBIT_CENTER} ${ORBIT_CENTER})`}
            fill="none"
            stroke={simulation.accentColor}
            strokeOpacity="0.52"
            strokeWidth="2.5"
            strokeDasharray="7 6"
          />

          {/* Earth atmospheric halo */}
          <circle
            cx={ORBIT_CENTER}
            cy={ORBIT_CENTER}
            r={EARTH_VISUAL_RADIUS + 18}
            fill="url(#satLabEarthGlow)"
          />

          {/* Earth sphere */}
          <circle
            cx={ORBIT_CENTER}
            cy={ORBIT_CENTER}
            r={EARTH_VISUAL_RADIUS}
            fill="url(#satLabEarthOcean)"
            stroke="#7dd3fc"
            strokeWidth="2.5"
          />

          {/* Continents & clouds clipped inside Earth */}
          <g clipPath="url(#satLabEarthClip)">
            <path
              d="M162 174 C178 164, 198 170, 194 188 C190 202, 174 206, 164 196 C156 188, 155 179, 162 174 Z"
              fill="#4ade80"
              opacity="0.9"
            />
            <path
              d="M210 186 C228 176, 246 188, 240 212 C234 228, 214 232, 206 218 C200 206, 200 192, 210 186 Z"
              fill="#22c55e"
              opacity="0.88"
            />
            <path
              d="M174 222 C188 218, 200 228, 194 242 C184 248, 168 240, 174 222 Z"
              fill="#4ade80"
              opacity="0.85"
            />
            <rect x="158" y="164" width="38" height="7" rx="3.5" fill="#ffffff" opacity="0.65" />
            <rect x="202" y="226" width="36" height="6" rx="3" fill="#ffffff" opacity="0.58" />
          </g>

          {/* Earth label */}
          <text
            x={ORBIT_CENTER}
            y={ORBIT_CENTER + EARTH_VISUAL_RADIUS + 20}
            textAnchor="middle"
            fill="#bae6fd"
            fontSize="12"
            fontWeight="800"
            fontFamily="Nunito, sans-serif"
          >
            Earth
          </text>

          {/* Line connecting Earth center to satellite position */}
          <line
            x1={ORBIT_CENTER}
            y1={ORBIT_CENTER}
            x2={x}
            y2={y}
            stroke={simulation.secondaryColor}
            strokeOpacity="0.28"
            strokeWidth="1.5"
            strokeDasharray="3 4"
          />

          {/* Visible pulsing position marker & satellite */}
          <g transform={`translate(${x}, ${y})`}>
            <circle
              cx="0"
              cy="0"
              r="20"
              fill={simulation.accentColor}
              fillOpacity="0.22"
              stroke={simulation.accentColor}
              strokeWidth="1.5"
              className="orbit-marker-pulse"
            />
            <circle
              cx="0"
              cy="0"
              r="5.5"
              fill="#ffffff"
              stroke={simulation.accentColor}
              strokeWidth="2.5"
            />

            {/* Friendly miniature satellite icon above beacon */}
            <g transform="translate(0, -18) rotate(-20)">
              <rect x="-15" y="-5" width="9" height="10" rx="2" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="1.2" />
              <rect x="6" y="-5" width="9" height="10" rx="2" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="1.2" />
              <rect x="-6" y="-6.5" width="12" height="13" rx="3.5" fill={simulation.accentColor} stroke="#ffffff" strokeWidth="1.4" />
              <circle cx="0" cy="0" r="2.2" fill="#0f172a" />
            </g>

            {/* Position marker tag */}
            <g transform="translate(0, 26)">
              <rect
                x="-34"
                y="-10"
                width="68"
                height="20"
                rx="10"
                fill="rgba(10, 15, 45, 0.9)"
                stroke={simulation.accentColor}
                strokeWidth="1.2"
              />
              <text
                x="0"
                y="3.5"
                textAnchor="middle"
                fill="#ffffff"
                fontSize="10"
                fontWeight="800"
                fontFamily="Nunito, sans-serif"
              >
                {satellite.shortName}
              </text>
            </g>
          </g>
        </svg>

        <div className="orbit-telemetry-strip">
          <div className="orbit-telemetry-tile">
            <Clock size={14} color="#38bdf8" aria-hidden="true" />
            <div>
              <span className="orbit-tile-label">Sim Time</span>
              <strong className="orbit-tile-val">{simTimeMinutes.toFixed(1)} min</strong>
            </div>
          </div>
          <div className="orbit-telemetry-tile">
            <Compass size={14} color="#c084fc" aria-hidden="true" />
            <div>
              <span className="orbit-tile-label">Orbit Angle</span>
              <strong className="orbit-tile-val">{angleDeg}°</strong>
            </div>
          </div>
          <div className="orbit-telemetry-tile">
            <ArrowUpFromLine size={14} color="#4de1d2" aria-hidden="true" />
            <div>
              <span className="orbit-tile-label">Altitude</span>
              <strong className="orbit-tile-val">{altitudeKm.toLocaleString()} km</strong>
            </div>
          </div>
          <div className="orbit-telemetry-tile">
            <RefreshCw size={14} color="#ffc857" aria-hidden="true" />
            <div>
              <span className="orbit-tile-label">Loops Completed</span>
              <strong className="orbit-tile-val">{orbitsCompleted}</strong>
            </div>
          </div>
        </div>
      </div>

      {showControls && (
        <div className="orbit-controls-panel" aria-label="Experiment controls">
        <div className="orbit-primary-actions">
          <button
            type="button"
            className="btn-orbit-play"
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
            className="btn-orbit-reset"
            onClick={onResetSimulation}
          >
            <RotateCcw size={15} aria-hidden="true" />
            <span>Reset Simulation</span>
          </button>
        </div>

        <div className="orbit-speed-row">
          <span className="orbit-speed-label">
            <Gauge size={16} color="#22d3ee" aria-hidden="true" />
            <span>Simulation Speed:</span>
          </span>

          <div className="orbit-speed-buttons" role="group" aria-label="Simulation speed options">
            {SATELLITE_SIMULATION_SPEEDS.map((speed) => {
              const isActive = speedMultiplier === speed.multiplier;
              return (
                <button
                  key={speed.id}
                  type="button"
                  className={`orbit-speed-btn ${isActive ? 'is-active' : ''}`}
                  onClick={() => onChangeSpeed(speed.multiplier)}
                  aria-pressed={isActive}
                >
                  {speed.label}
                </button>
              );
            })}
          </div>
        </div>

          <p className="orbit-disclaimer-note">
            <Info size={16} color="#22d3ee" style={{ flexShrink: 0, marginTop: '1px' }} aria-hidden="true" />
            <span>
              Speed and reset controls only change this learning simulation—real satellites stay on their own orbits in space!
            </span>
          </p>
        </div>
      )}
    </section>
  );
}
