import { Gauge, Pause, Play, Plus, RotateCcw, Trash2 } from 'lucide-react';
import './SimulationToolbar.css';

const PLAYGROUND_SPEEDS = [1, 2, 5, 10];

export default function SimulationToolbar({
  bodies,
  selectedBodyId,
  isPlaying,
  hasStarted,
  speedMultiplier,
  onTogglePlay,
  onReset,
  onChangeSpeed,
  onOpenAddPlanet,
  onRemoveSelectedPlanet,
  onSelectBody,
}) {
  const selectedBody = bodies.find((b) => b.id === selectedBodyId);
  const canRemove = Boolean(selectedBody && !selectedBody.isStar && bodies.length > 1);

  const playLabel = isPlaying ? 'Pause' : hasStarted ? 'Resume' : 'Play';

  return (
    <div className="sim-toolbar" role="region" aria-label="Simulation controls">
      <div className="sim-toolbar-group">
        <button
          type="button"
          className="toolbar-btn-play"
          onClick={onTogglePlay}
          aria-pressed={isPlaying}
        >
          {isPlaying ? (
            <Pause size={16} aria-hidden="true" />
          ) : (
            <Play size={16} aria-hidden="true" />
          )}
          <span>{playLabel}</span>
        </button>

        <button
          type="button"
          className="toolbar-btn-secondary"
          onClick={onReset}
        >
          <RotateCcw size={15} aria-hidden="true" />
          <span>Reset</span>
        </button>

        <div className="toolbar-speed-group" role="group" aria-label="Simulation speed">
          <span className="toolbar-speed-label">
            <Gauge size={14} aria-hidden="true" />
            <span>Speed</span>
          </span>
          {PLAYGROUND_SPEEDS.map((mult) => {
            const active = speedMultiplier === mult;
            return (
              <button
                key={mult}
                type="button"
                className={`toolbar-speed-btn ${active ? 'is-active' : ''}`}
                onClick={() => onChangeSpeed(mult)}
                aria-pressed={active}
              >
                {mult}x
              </button>
            );
          })}
        </div>
      </div>

      <div className="sim-toolbar-group">
        <label htmlFor="playground-select-body" className="sr-only">
          Select Body
        </label>
        <select
          id="playground-select-body"
          className="toolbar-select"
          value={selectedBodyId}
          onChange={(e) => onSelectBody(e.target.value)}
          aria-label="Select a planet or the Sun"
        >
          {bodies.map((body) => (
            <option key={body.id} value={body.id}>
              {body.isStar ? `☀ ${body.name}` : body.isCustom ? `★ ${body.name}` : body.name}
            </option>
          ))}
        </select>

        <button
          type="button"
          className="toolbar-btn-secondary toolbar-btn-add"
          onClick={onOpenAddPlanet}
        >
          <Plus size={15} aria-hidden="true" />
          <span>Add Planet</span>
        </button>

        <button
          type="button"
          className="toolbar-btn-secondary toolbar-btn-remove"
          onClick={onRemoveSelectedPlanet}
          disabled={!canRemove}
          title={
            canRemove
              ? `Remove ${selectedBody.name} from simulation`
              : 'Select any planet (not the Sun) to remove it'
          }
        >
          <Trash2 size={15} aria-hidden="true" />
          <span>Remove Planet</span>
        </button>
      </div>
    </div>
  );
}

