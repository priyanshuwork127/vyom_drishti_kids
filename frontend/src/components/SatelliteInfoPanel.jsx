import {
  Bookmark,
  Clock,
  Compass,
  Gauge,
  Pause,
  Play,
  RotateCcw,
  Satellite,
  Target,
} from 'lucide-react';
import { SATELLITE_SIMULATION_SPEEDS } from '../data/satellitesData';
import './SatelliteInfoPanel.css';

export default function SatelliteInfoPanel({
  satellite,
  altitudeKm,
  onChangeAltitude,
  orbitalSpeedKms,
  isPlaying,
  onTogglePlay,
  speedMultiplier,
  onChangeSpeed,
  onResetSimulation,
  onSaveConfiguration,
  isSaving,
  saveMessage,
}) {
  const { metrics } = satellite;

  return (
    <article className="sat-info-card" aria-labelledby="selected-satellite-name">
      <div className="sat-info-top">
        <div className="sat-info-title-group">
          <Satellite size={20} color="#38bdf8" aria-hidden="true" />
          <h2 id="selected-satellite-name" className="sat-info-title">
            {satellite.name}
          </h2>
        </div>

        <span className="sat-info-type-pill">{satellite.type}</span>
      </div>

      {/* Orbit Altitude Slider */}
      <div className="sat-altitude-box">
        <div className="sat-altitude-head">
          <label htmlFor="satellite-altitude-config" className="sat-altitude-label">
            Orbit Altitude
          </label>
          <span className="sat-altitude-val">{Number(altitudeKm).toLocaleString()} km</span>
        </div>
        <input
          id="satellite-altitude-config"
          type="range"
          className="sat-altitude-range"
          min="100"
          max="40000"
          step="50"
          value={altitudeKm}
          onChange={(e) => onChangeAltitude(Number(e.target.value))}
        />
      </div>

      {/* 3 Compact Metric Tiles */}
      <div className="sat-metrics-grid">
        <div className="sat-metric-box">
          <Compass size={16} color="#38bdf8" aria-hidden="true" />
          <div>
            <span className="sat-metric-label">Inclination</span>
            <strong className="sat-metric-value">{metrics.inclinationDeg}°</strong>
          </div>
        </div>

        <div className="sat-metric-box">
          <Clock size={16} color="#c084fc" aria-hidden="true" />
          <div>
            <span className="sat-metric-label">Orbital Period</span>
            <strong className="sat-metric-value">
              {metrics.orbitalPeriodMin.toLocaleString()} min
            </strong>
          </div>
        </div>

        <div className="sat-metric-box">
          <Gauge size={16} color="#4de1d2" aria-hidden="true" />
          <div>
            <span className="sat-metric-label">Orbital Speed</span>
            <strong className="sat-metric-value">{orbitalSpeedKms.toFixed(2)} km/s</strong>
          </div>
        </div>
      </div>

      {/* Play/Pause, Reset & Speed Controls */}
      <div className="sat-controls-row">
        <button
          type="button"
          className="sat-btn-pause"
          onClick={onTogglePlay}
          aria-pressed={isPlaying}
        >
          {isPlaying ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
          <span>{isPlaying ? 'Pause Orbit' : 'Resume Orbit'}</span>
        </button>

        <button type="button" className="sat-btn-reset" onClick={onResetSimulation}>
          <RotateCcw size={14} aria-hidden="true" />
          <span>Reset Simulation</span>
        </button>

        <div className="sat-speed-group" role="group" aria-label="Simulation speed">
          <span className="sat-speed-text">Speed:</span>
          {SATELLITE_SIMULATION_SPEEDS.map((spd) => (
            <button
              key={spd.id}
              type="button"
              className={`sat-speed-pill ${speedMultiplier === spd.multiplier ? 'is-active' : ''}`}
              onClick={() => onChangeSpeed(spd.multiplier)}
            >
              {spd.label}
            </button>
          ))}
        </div>
      </div>

      {/* Mission Purpose Card */}
      <div className="sat-purpose-box">
        <div className="sat-purpose-content">
          <h3 className="sat-purpose-title">
            <Target size={15} color="#ffc857" aria-hidden="true" />
            <span>Mission Purpose</span>
          </h3>
          <p className="sat-purpose-text">{satellite.missionPurpose}</p>
        </div>

        <div className="sat-purpose-window" aria-hidden="true">
          <svg viewBox="0 0 90 66" width="84" height="62">
            <defs>
              <linearGradient id="satWindowEarth" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#090f26" />
                <stop offset="60%" stopColor="#0284c7" />
                <stop offset="100%" stopColor="#4de1d2" />
              </linearGradient>
            </defs>
            <rect x="3" y="3" width="84" height="60" rx="14" fill="url(#satWindowEarth)" stroke="#475569" strokeWidth="3" />
            <circle cx="20" cy="16" r="1.5" fill="#fff" />
            <circle cx="66" cy="14" r="1.5" fill="#ffc857" />
            <path d="M5 48 Q45 30 85 50 L85 60 L5 60 Z" fill="#38bdf8" opacity="0.55" />
          </svg>
        </div>
      </div>

      {/* Save Configuration Action */}
      <div className="sat-save-row">
        <button
          type="button"
          className="sat-btn-save"
          disabled={isSaving}
          onClick={onSaveConfiguration}
        >
          <Bookmark size={15} aria-hidden="true" />
          <span>{isSaving ? 'Saving…' : 'Save Satellite Configuration'}</span>
        </button>

        {saveMessage && (
          <span className="sat-save-status" role="status">
            {saveMessage}
          </span>
        )}
      </div>
    </article>
  );
}
