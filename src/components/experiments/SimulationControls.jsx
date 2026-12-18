import { Pause, Play, RotateCcw } from 'lucide-react';

export default function SimulationControls({
  isPlaying,
  hasStarted = true,
  onTogglePlay,
  onReset,
  speedOptions = [],
  speedMultiplier,
  onChangeSpeed,
  playLabel = 'Start',
  pauseLabel = 'Pause',
  resumeLabel = 'Resume',
}) {
  const buttonText = isPlaying ? pauseLabel : hasStarted ? resumeLabel : playLabel;

  return (
    <div className="exp-sim-controls-bar">
      <div className="exp-control-group">
        <button type="button" className="exp-primary-btn" onClick={onTogglePlay}>
          {isPlaying ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
          <span>{buttonText}</span>
        </button>

        <button type="button" className="exp-secondary-btn" onClick={onReset}>
          <RotateCcw size={15} aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>

      {speedOptions.length > 0 && (
        <div className="exp-control-group" role="group" aria-label="Simulation speed">
          <span style={{ fontSize: '0.82rem', color: '#94a3b8', fontWeight: 700 }}>Speed:</span>
          {speedOptions.map((opt) => (
            <button
              key={opt.id ?? opt.multiplier}
              type="button"
              className={`exp-speed-pill ${speedMultiplier === opt.multiplier ? 'is-active' : ''}`}
              onClick={() => onChangeSpeed(opt.multiplier)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

