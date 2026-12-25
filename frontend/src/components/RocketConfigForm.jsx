import { useState } from 'react';
import { ChevronDown, RotateCcw, SlidersHorizontal, Wrench } from 'lucide-react';
import './RocketConfigForm.css';

export default function RocketConfigForm({
  config,
  performance,
  onChangeField,
  onSelectEngine,
  onApplyPreset,
  onResetConfig,
  bodyTypes,
  engineTypes,
  fuelTypes,
  colors,
  presets,
}) {
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const { parts, validation } = performance;
  const { bodyType, engineType } = parts;
  const errors = validation.errors;

  return (
    <section className="rocket-config-card" aria-labelledby="rocket-config-heading">
      <div className="rocket-config-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Wrench size={16} color="#c084fc" aria-hidden="true" />
          <h2 id="rocket-config-heading" className="rocket-config-title">
            Rocket Configuration
          </h2>
        </div>

        <button
          type="button"
          className="btn-reset-original"
          onClick={onResetConfig}
        >
          <RotateCcw size={13} aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>

      <div className="rocket-form-grid">
        {/* Row 1: Rocket Name & Rocket Colour */}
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
              {colors.map((swatch) => {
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

        {/* Row 2: Rocket Body Type */}
        <div className="rocket-field-box">
          <div className="rocket-field-top">
            <span className="rocket-field-label">Rocket Body Type</span>
            <span className="rocket-field-unit">
              Max Payload: {bodyType.maxPayloadKg.toLocaleString()} kg
            </span>
          </div>
          <div className="rocket-body-cards" role="radiogroup" aria-label="Rocket body type">
            {bodyTypes.map((body) => {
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
                    ≤ {(body.maxPayloadKg / 1000).toFixed(1)}t
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Row 3: Engine Type & Number of Stages */}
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
              {engineTypes.map((eng) => (
                <option key={eng.id} value={eng.id}>
                  {eng.name}
                </option>
              ))}
            </select>
          </div>

          <div className="rocket-field-box">
            <div className="rocket-field-top">
              <span className="rocket-field-label">Stages</span>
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
                    {stageCount}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Row 4: Engine Thrust */}
        <div className="rocket-field-box">
          <div className="rocket-field-top">
            <label htmlFor="rocket-thrust-range" className="rocket-field-label">
              Engine Thrust
            </label>
            <span className="rocket-field-unit">
              {Number(config.engineThrustKn || 0).toLocaleString()} kN
            </span>
          </div>
          <input
            id="rocket-thrust-range"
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
          {errors.engineThrustKn && (
            <span className="rocket-field-error">{errors.engineThrustKn}</span>
          )}
        </div>

        {/* Row 5: Fuel Type & Fuel Capacity */}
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
              {fuelTypes.map((fuel) => (
                <option key={fuel.id} value={fuel.id}>
                  {fuel.name}
                </option>
              ))}
            </select>
          </div>

          <div className="rocket-field-box">
            <div className="rocket-field-top">
              <label htmlFor="rocket-fuel-range" className="rocket-field-label">
                Fuel Capacity
              </label>
              <span className="rocket-field-unit">
                {Number(config.fuelCapacityKg || 0).toLocaleString()} kg
              </span>
            </div>
            <input
              id="rocket-fuel-range"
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
            {errors.fuelCapacityKg && (
              <span className="rocket-field-error">{errors.fuelCapacityKg}</span>
            )}
          </div>
        </div>

        {/* Row 6: Payload Mass */}
        <div className="rocket-field-box">
          <div className="rocket-field-top">
            <label htmlFor="rocket-payload-range" className="rocket-field-label">
              Payload Mass
            </label>
            <span className="rocket-field-unit">
              {Number(config.payloadMassKg || 0).toLocaleString()} kg (Max:{' '}
              {bodyType.maxPayloadKg.toLocaleString()} kg)
            </span>
          </div>
          <input
            id="rocket-payload-range"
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
          {errors.payloadMassKg && (
            <span className="rocket-field-error">{errors.payloadMassKg}</span>
          )}
        </div>

        {/* Expandable Advanced Settings (Presets & Exact Numeric Inputs) */}
        <div className="rocket-advanced-wrap">
          <button
            type="button"
            className="rocket-advanced-toggle"
            onClick={() => setAdvancedOpen((v) => !v)}
            aria-expanded={advancedOpen}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
              <SlidersHorizontal size={14} color="#4de1d2" aria-hidden="true" />
              <span>Advanced Settings &amp; Presets</span>
            </span>
            <ChevronDown
              size={15}
              style={{
                transform: advancedOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 0.16s ease',
              }}
              aria-hidden="true"
            />
          </button>

          {advancedOpen && (
            <div className="rocket-advanced-body">
              <div className="rocket-presets-row" aria-label="Educational rocket presets">
                <span className="rocket-presets-label">Presets:</span>
                {presets.map((preset) => (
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

              <div className="rocket-three-col">
                <label className="rocket-adv-num-label">
                  <span>Thrust (kN)</span>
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
                </label>

                <label className="rocket-adv-num-label">
                  <span>Fuel (kg)</span>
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
                </label>

                <label className="rocket-adv-num-label">
                  <span>Payload (kg)</span>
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
                </label>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
