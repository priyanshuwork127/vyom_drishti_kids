import { RotateCcw, Wrench } from 'lucide-react';
import {
  ROCKET_BODY_TYPES,
  ROCKET_COLORS,
  ROCKET_ENGINE_TYPES,
  ROCKET_FUEL_TYPES,
  ROCKET_PRESETS,
} from '../data/rocketsData';
import './RocketConfigForm.css';

export default function RocketConfigForm({
  config,
  performance,
  onChangeField,
  onSelectEngine,
  onApplyPreset,
  onResetConfig,
}) {
  const { parts, validation } = performance;
  const { bodyType, engineType } = parts;
  const errors = validation.errors;

  return (
    <section className="rocket-config-card" aria-labelledby="rocket-config-heading">
      <div className="rocket-config-header">
        <div>
          <div className="rocket-config-eyebrow">
            <Wrench size={13} aria-hidden="true" />
            <span>Rocket Configurator</span>
          </div>
          <h2 id="rocket-config-heading" className="rocket-config-title">
            Customize Your Rocket
          </h2>
        </div>

        <button
          type="button"
          className="btn-reset-original"
          onClick={onResetConfig}
        >
          <RotateCcw size={14} aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>

      <div className="rocket-presets-row" aria-label="Educational rocket presets">
        <span className="rocket-presets-label">Presets:</span>
        {ROCKET_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            className="rocket-preset-btn"
            onClick={() => onApplyPreset(preset.config)}
          >
            {preset.label}
          </button>
        ))}
      </div>

      <div className="rocket-form-grid">
        <div className="rocket-two-col">
          <div className="rocket-field-box">
            <div className="rocket-field-top">
              <label htmlFor="rocket-name-input" className="rocket-field-label">
                Rocket Name
              </label>
            </div>
            <input
              id="rocket-name-input"
              type="text"
              maxLength={30}
              className="rocket-text-input"
              value={config.name}
              placeholder="e.g. Vyom Explorer-1"
              onChange={(e) => onChangeField('name', e.target.value)}
            />
            {errors.name && <span className="rocket-field-error">{errors.name}</span>}
          </div>

          <div className="rocket-field-box">
            <div className="rocket-field-top">
              <span className="rocket-field-label">Rocket Colour</span>
              <span className="rocket-field-unit">{config.color}</span>
            </div>
            <div className="color-swatches-row">
              {ROCKET_COLORS.map((swatch) => {
                const active =
                  String(config.color).toLowerCase() === swatch.hex.toLowerCase();
                return (
                  <button
                    key={swatch.hex}
                    type="button"
                    className={`color-swatch-btn ${active ? 'is-active' : ''}`}
                    style={{ backgroundColor: swatch.hex }}
                    onClick={() => onChangeField('color', swatch.hex)}
                    aria-label={`Choose ${swatch.name}`}
                    aria-pressed={active}
                  />
                );
              })}
              <input
                type="color"
                className="color-picker-input"
                value={config.color}
                onChange={(e) => onChangeField('color', e.target.value)}
                aria-label="Pick custom rocket colour"
              />
            </div>
          </div>
        </div>

        <div className="rocket-field-box">
          <div className="rocket-field-top">
            <span className="rocket-field-label">Rocket Body Type</span>
            <span className="rocket-field-unit">
              Max Payload: {bodyType.maxPayloadKg.toLocaleString()} kg
            </span>
          </div>
          <div className="rocket-body-cards" role="radiogroup" aria-label="Rocket body type">
            {ROCKET_BODY_TYPES.map((body) => {
              const active = body.id === config.bodyTypeId;
              return (
                <button
                  key={body.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  className={`rocket-choice-btn ${active ? 'is-active' : ''}`}
                  onClick={() => onChangeField('bodyTypeId', body.id)}
                >
                  <span className="rocket-choice-name">{body.name}</span>
                  <span className="rocket-choice-meta">
                    Payload ≤ {(body.maxPayloadKg / 1000).toFixed(1)}t
                  </span>
                </button>
              );
            })}
          </div>
          <span className="rocket-field-hint">{bodyType.description}</span>
        </div>

        <div className="rocket-two-col">
          <div className="rocket-field-box">
            <div className="rocket-field-top">
              <label htmlFor="rocket-engine-select" className="rocket-field-label">
                Engine Type
              </label>
            </div>
            <select
              id="rocket-engine-select"
              className="rocket-select"
              value={config.engineTypeId}
              onChange={(e) => onSelectEngine(e.target.value)}
            >
              {ROCKET_ENGINE_TYPES.map((eng) => (
                <option key={eng.id} value={eng.id}>
                  {eng.name}
                </option>
              ))}
            </select>
            <span className="rocket-field-hint">{engineType.description}</span>
          </div>

          <div className="rocket-field-box">
            <div className="rocket-field-top">
              <span className="rocket-field-label">Number of Stages</span>
              <span className="rocket-field-unit">{config.stages} (1–3)</span>
            </div>
            <div className="stages-btn-row" role="group" aria-label="Number of stages">
              {[1, 2, 3].map((stageCount) => {
                const active = Number(config.stages) === stageCount;
                return (
                  <button
                    key={stageCount}
                    type="button"
                    className={`stage-pill-btn ${active ? 'is-active' : ''}`}
                    onClick={() => onChangeField('stages', stageCount)}
                    aria-pressed={active}
                  >
                    {stageCount} {stageCount === 1 ? 'Stage' : 'Stages'}
                  </button>
                );
              })}
            </div>
            <span className="rocket-field-hint">
              Extra stages add hardware mass (+{bodyType.stageStructureMassKg.toLocaleString()} kg/stage).
            </span>
          </div>
        </div>

        <div className="rocket-field-box">
          <div className="rocket-field-top">
            <label htmlFor="rocket-thrust-input" className="rocket-field-label">
              Engine Thrust
            </label>
            <span className="rocket-field-unit">
              {Number(config.engineThrustKn || 0).toLocaleString()} kN
            </span>
          </div>
          <input
            type="range"
            aria-label="Engine thrust slider in kN"
            className="rocket-range"
            min={engineType.minThrustKn}
            max={engineType.maxThrustKn}
            step="50"
            value={Math.min(
              engineType.maxThrustKn,
              Math.max(engineType.minThrustKn, Number(config.engineThrustKn) || engineType.minThrustKn)
            )}
            onChange={(e) => onChangeField('engineThrustKn', Number(e.target.value))}
          />
          <input
            id="rocket-thrust-input"
            type="number"
            min="1"
            max="25000"
            step="50"
            className="rocket-text-input"
            value={config.engineThrustKn}
            onChange={(e) => onChangeField('engineThrustKn', e.target.value)}
          />
          {errors.engineThrustKn && (
            <span className="rocket-field-error">{errors.engineThrustKn}</span>
          )}
        </div>

        <div className="rocket-two-col">
          <div className="rocket-field-box">
            <div className="rocket-field-top">
              <label htmlFor="rocket-fuel-type" className="rocket-field-label">
                Fuel Type
              </label>
            </div>
            <select
              id="rocket-fuel-type"
              className="rocket-select"
              value={config.fuelTypeId}
              onChange={(e) => onChangeField('fuelTypeId', e.target.value)}
            >
              {ROCKET_FUEL_TYPES.map((fuel) => (
                <option key={fuel.id} value={fuel.id}>
                  {fuel.name}
                </option>
              ))}
            </select>
            <span className="rocket-field-hint">{performance.parts.fuelType.description}</span>
          </div>

          <div className="rocket-field-box">
            <div className="rocket-field-top">
              <label htmlFor="rocket-fuel-input" className="rocket-field-label">
                Fuel Capacity
              </label>
              <span className="rocket-field-unit">
                kg (Max: {bodyType.maxFuelCapacityKg.toLocaleString()} kg)
              </span>
            </div>
            <input
              type="range"
              aria-label="Fuel capacity slider in kg"
              className="rocket-range"
              min="5000"
              max={bodyType.maxFuelCapacityKg}
              step="1000"
              value={Math.min(
                bodyType.maxFuelCapacityKg,
                Math.max(5000, Number(config.fuelCapacityKg) || 5000)
              )}
              onChange={(e) => onChangeField('fuelCapacityKg', Number(e.target.value))}
            />
            <input
              id="rocket-fuel-input"
              type="number"
              min="1"
              max={bodyType.maxFuelCapacityKg * 2}
              step="500"
              className="rocket-text-input"
              value={config.fuelCapacityKg}
              onChange={(e) => onChangeField('fuelCapacityKg', e.target.value)}
            />
            {errors.fuelCapacityKg && (
              <span className="rocket-field-error">{errors.fuelCapacityKg}</span>
            )}
          </div>
        </div>

        <div className="rocket-field-box">
          <div className="rocket-field-top">
            <label htmlFor="rocket-payload-input" className="rocket-field-label">
              Payload Mass
            </label>
            <span className="rocket-field-unit">
              kg (Capacity: {bodyType.maxPayloadKg.toLocaleString()} kg)
            </span>
          </div>
          <input
            type="range"
            aria-label="Payload mass slider in kg"
            className="rocket-range"
            min="0"
            max={Math.round(bodyType.maxPayloadKg * 1.4)}
            step="100"
            value={Math.min(
              Math.round(bodyType.maxPayloadKg * 1.4),
              Math.max(0, Number(config.payloadMassKg) || 0)
            )}
            onChange={(e) => onChangeField('payloadMassKg', Number(e.target.value))}
          />
          <input
            id="rocket-payload-input"
            type="number"
            min="0"
            max="100000"
            step="100"
            className="rocket-text-input"
            value={config.payloadMassKg}
            onChange={(e) => onChangeField('payloadMassKg', e.target.value)}
          />
          {errors.payloadMassKg && (
            <span className="rocket-field-error">{errors.payloadMassKg}</span>
          )}
        </div>
      </div>
    </section>
  );
}

