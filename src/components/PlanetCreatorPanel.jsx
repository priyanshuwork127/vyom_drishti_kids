import { useEffect, useRef, useState } from 'react';
import { Info, Sparkles, X } from 'lucide-react';
import {
  CUSTOM_PLANET_COLORS,
  DEFAULT_CUSTOM_PLANET_FORM,
  buildCustomPlanetObject,
  validateCustomPlanetInput,
} from '../data/customPlanetsStorage';
import { evaluateGravityExperiment, REFERENCE_PERSON_MASS_KG } from '../simulation/gravity';
import {
  AU_IN_METERS,
  analyzeOrbitExperiment,
  calculateCircularOrbitalSpeed,
} from '../simulation/orbitalMechanics';
import { formatDurationFromSeconds } from '../simulation/planetSimulation';
import { PlanetSphere } from './PlanetArt';
import './PlanetCreatorPanel.css';

function getInitialFormValues(editingPlanet) {
  if (editingPlanet?.customInput) {
    const ci = editingPlanet.customInput;
    return {
      name: ci.name,
      color: ci.color,
      massKg: String(ci.massKg),
      radiusKm: String(ci.radiusKm),
      distanceKm: String(ci.distanceKm),
      velocityKmPerSec: String(ci.velocityKmPerSec),
    };
  }
  return DEFAULT_CUSTOM_PLANET_FORM;
}

export default function PlanetCreatorPanel({
  editingPlanet,
  onClose,
  onSavePlanet,
}) {
  const [formValues, setFormValues] = useState(() =>
    getInitialFormValues(editingPlanet)
  );
  const [submitted, setSubmitted] = useState(false);
  const nameInputRef = useRef(null);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      nameInputRef.current?.focus();
    });

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  const validation = validateCustomPlanetInput(formValues);
  const previewName = String(formValues.name || '').trim() || 'My Custom Planet';
  const safeRadiusKm =
    Number.isFinite(Number(formValues.radiusKm)) && Number(formValues.radiusKm) > 0
      ? Math.max(500, Math.min(200000, Number(formValues.radiusKm)))
      : 6371;
  const safeMassKg =
    Number.isFinite(Number(formValues.massKg)) && Number(formValues.massKg) > 0
      ? Number(formValues.massKg)
      : 5.9722e24;
  const safeDistanceKm =
    Number.isFinite(Number(formValues.distanceKm)) && Number(formValues.distanceKm) > 0
      ? Number(formValues.distanceKm)
      : 149600000;
  const safeVelocityKmPerSec =
    Number.isFinite(Number(formValues.velocityKmPerSec)) &&
      Number(formValues.velocityKmPerSec) > 0
      ? Number(formValues.velocityKmPerSec)
      : 29.78;

  // Live preview object built using real SI conversion & existing physics engine
  const previewPlanet = buildCustomPlanetObject({
    id: editingPlanet?.id || 'custom-preview',
    name: previewName,
    color: formValues.color,
    massKg: safeMassKg,
    radiusKm: safeRadiusKm,
    distanceKm: safeDistanceKm,
    velocityKmPerSec: safeVelocityKmPerSec,
  });

  // Illustrative size in preview scales visibly with radius while keeping physics exact
  const previewSphereSize = Math.round(
    48 + (Math.log10(safeRadiusKm / 500) / Math.log10(200000 / 500)) * 66
  );

  const previewGravity = evaluateGravityExperiment({
    massKg: safeMassKg,
    radiusM: safeRadiusKm * 1000,
    personMassKg: REFERENCE_PERSON_MASS_KG,
  });
  const previewOrbit = analyzeOrbitExperiment({
    distanceM: safeDistanceKm * 1000,
    velocityMs: safeVelocityKmPerSec * 1000,
  });

  const handleFieldChange = (field, value) => {
    setFormValues((prev) => ({ ...prev, [field]: value }));
  };

  const handleUseCircularVelocity = () => {
    const circKmPerSec = calculateCircularOrbitalSpeed(safeDistanceKm * 1000) / 1000;
    handleFieldChange('velocityKmPerSec', circKmPerSec.toFixed(2));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setSubmitted(true);
    if (!validation.isValid) return;

    const savedPlanet = buildCustomPlanetObject({
      id: editingPlanet?.id,
      ...validation.parsed,
    });
    onSavePlanet(savedPlanet, Boolean(editingPlanet));
  };

  return (
    <div
      className="creator-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="planet-creator-title"
      onClick={onClose}
    >
      <div className="creator-dialog" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="creator-close-btn"
          onClick={onClose}
          aria-label="Close planet creator"
        >
          <X size={20} />
        </button>

        <div className="creator-header">
          <div className="creator-eyebrow">
            <Sparkles size={13} aria-hidden="true" />
            <span>{editingPlanet ? 'Edit Custom World' : 'Planet Builder'}</span>
          </div>
          <h2 id="planet-creator-title" className="creator-title">
            {editingPlanet ? `Edit ${editingPlanet.name}` : 'Create Your Own Planet'}
          </h2>
          <p className="creator-subtitle">
            Pick a name, colour, and space numbers—your planet runs on the real gravity and orbit engine!
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="creator-grid">
            <div className="creator-form">
              <div className="creator-field">
                <div className="creator-label-row">
                  <label htmlFor="custom-name" className="creator-label">
                    Planet Name
                  </label>
                  <span className="creator-unit-tag">Text</span>
                </div>
                <input
                  ref={nameInputRef}
                  id="custom-name"
                  type="text"
                  maxLength={28}
                  className="creator-input"
                  value={formValues.name}
                  placeholder="e.g. Astra-9"
                  onChange={(e) => handleFieldChange('name', e.target.value)}
                />
                {submitted && validation.errors.name && (
                  <span className="creator-error">{validation.errors.name}</span>
                )}
              </div>

              <div className="creator-field">
                <div className="creator-label-row">
                  <span className="creator-label">Planet Colour</span>
                  <span className="creator-unit-tag">{formValues.color}</span>
                </div>
                <div className="color-swatches-row">
                  {CUSTOM_PLANET_COLORS.map((swatch) => {
                    const isActive =
                      formValues.color.toLowerCase() === swatch.hex.toLowerCase();
                    return (
                      <button
                        key={swatch.hex}
                        type="button"
                        className={`color-swatch-btn ${isActive ? 'is-active' : ''}`}
                        style={{ backgroundColor: swatch.hex }}
                        onClick={() => handleFieldChange('color', swatch.hex)}
                        aria-label={`Choose ${swatch.name}`}
                        aria-pressed={isActive}
                      />
                    );
                  })}
                  <input
                    type="color"
                    aria-label="Pick custom colour"
                    className="color-picker-input"
                    value={formValues.color}
                    onChange={(e) => handleFieldChange('color', e.target.value)}
                  />
                </div>
              </div>

              <div className="creator-field">
                <div className="creator-label-row">
                  <label htmlFor="custom-mass" className="creator-label">
                    Planet Mass
                  </label>
                  <span className="creator-unit-tag">Unit: kg</span>
                </div>
                <div className="creator-input-wrap">
                  <input
                    id="custom-mass"
                    type="text"
                    inputMode="decimal"
                    className="creator-input"
                    value={formValues.massKg}
                    placeholder="5.9722e24"
                    onChange={(e) => handleFieldChange('massKg', e.target.value)}
                  />
                  <span className="creator-input-unit">kg</span>
                </div>
                <div className="creator-quick-pills">
                  <button
                    type="button"
                    className="creator-quick-btn"
                    onClick={() => handleFieldChange('massKg', '6.417e23')}
                  >
                    Mars Mass
                  </button>
                  <button
                    type="button"
                    className="creator-quick-btn"
                    onClick={() => handleFieldChange('massKg', '5.9722e24')}
                  >
                    Earth Mass
                  </button>
                  <button
                    type="button"
                    className="creator-quick-btn"
                    onClick={() => handleFieldChange('massKg', '1.194e25')}
                  >
                    2× Earth Mass
                  </button>
                </div>
                {submitted && validation.errors.massKg && (
                  <span className="creator-error">{validation.errors.massKg}</span>
                )}
              </div>

              <div className="creator-field">
                <div className="creator-label-row">
                  <label htmlFor="custom-radius" className="creator-label">
                    Planet Radius
                  </label>
                  <span className="creator-unit-tag">Unit: km</span>
                </div>
                <div className="creator-input-wrap">
                  <input
                    id="custom-radius"
                    type="number"
                    min="500"
                    max="200000"
                    step="10"
                    className="creator-input"
                    value={formValues.radiusKm}
                    onChange={(e) => handleFieldChange('radiusKm', e.target.value)}
                  />
                  <span className="creator-input-unit">km</span>
                </div>
                {submitted && validation.errors.radiusKm && (
                  <span className="creator-error">{validation.errors.radiusKm}</span>
                )}
              </div>

              <div className="creator-field">
                <div className="creator-label-row">
                  <label htmlFor="custom-distance" className="creator-label">
                    Distance from Sun
                  </label>
                  <span className="creator-unit-tag">
                    Unit: km ({((safeDistanceKm * 1000) / AU_IN_METERS).toFixed(2)} AU)
                  </span>
                </div>
                <div className="creator-input-wrap">
                  <input
                    id="custom-distance"
                    type="number"
                    min="20000000"
                    max="6000000000"
                    step="1000000"
                    className="creator-input"
                    value={formValues.distanceKm}
                    onChange={(e) => handleFieldChange('distanceKm', e.target.value)}
                  />
                  <span className="creator-input-unit">km</span>
                </div>
                {submitted && validation.errors.distanceKm && (
                  <span className="creator-error">{validation.errors.distanceKm}</span>
                )}
              </div>

              <div className="creator-field">
                <div className="creator-label-row">
                  <label htmlFor="custom-velocity" className="creator-label">
                    Initial Orbital Velocity
                  </label>
                  <span className="creator-unit-tag">Unit: km/s</span>
                </div>
                <div className="creator-input-wrap">
                  <input
                    id="custom-velocity"
                    type="number"
                    min="1"
                    max="150"
                    step="0.1"
                    className="creator-input"
                    value={formValues.velocityKmPerSec}
                    onChange={(e) => handleFieldChange('velocityKmPerSec', e.target.value)}
                  />
                  <span className="creator-input-unit">km/s</span>
                </div>
                <div className="creator-quick-pills">
                  <button
                    type="button"
                    className="creator-quick-btn"
                    onClick={handleUseCircularVelocity}
                  >
                    Use Circular Speed ({(previewOrbit.circularSpeedMs / 1000).toFixed(2)} km/s)
                  </button>
                </div>
                {submitted && validation.errors.velocityKmPerSec && (
                  <span className="creator-error">{validation.errors.velocityKmPerSec}</span>
                )}
              </div>
            </div>

            <div className="creator-preview-panel" aria-label="Live custom planet preview">
              <div className="creator-preview-stage">
                <PlanetSphere planet={previewPlanet} size={previewSphereSize} />
                <div className="creator-preview-name">{previewName}</div>
                <div className="creator-preview-scale-note">
                  Illustrative visual size • Physics uses exact km
                </div>
              </div>

              <div className="creator-preview-stats">
                <div className="creator-preview-stat">
                  <span className="creator-preview-stat-label">Mass</span>
                  <span className="creator-preview-stat-val">
                    {safeMassKg.toExponential(2)} kg
                  </span>
                </div>
                <div className="creator-preview-stat">
                  <span className="creator-preview-stat-label">Radius</span>
                  <span className="creator-preview-stat-val">
                    {Math.round(safeRadiusKm).toLocaleString()} km
                  </span>
                </div>
                <div className="creator-preview-stat">
                  <span className="creator-preview-stat-label">Distance from Sun</span>
                  <span className="creator-preview-stat-val">
                    {(safeDistanceKm / 1e6).toFixed(1)}M km
                  </span>
                </div>
                <div className="creator-preview-stat">
                  <span className="creator-preview-stat-label">Surface Gravity (g)</span>
                  <span className="creator-preview-stat-val">
                    {previewGravity.gravityMs2.toFixed(2)} m/s²
                  </span>
                </div>
                <div className="creator-preview-stat">
                  <span className="creator-preview-stat-label">60 kg Weight (W)</span>
                  <span className="creator-preview-stat-val">
                    {previewGravity.weightNewtons.toFixed(1)} N
                  </span>
                </div>
                <div className="creator-preview-stat">
                  <span className="creator-preview-stat-label">Circular Orbit</span>
                  <span className="creator-preview-stat-val">
                    {(previewOrbit.circularSpeedMs / 1000).toFixed(2)} km/s •{' '}
                    {formatDurationFromSeconds(previewOrbit.circularPeriodSeconds)}
                  </span>
                </div>
              </div>

              <p className="creator-physics-note">
                <Info size={16} color="#22d3ee" style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
                <span>
                  Simplified 2D orbital model: {previewOrbit.isBound ? `forms a ${previewOrbit.trajectoryType} orbit` : 'exceeds escape speed'} at {safeVelocityKmPerSec.toFixed(2)} km/s.
                </span>
              </p>
            </div>
          </div>

          <div className="creator-actions">
            <button
              type="button"
              className="btn-creator-cancel"
              onClick={onClose}
            >
              Cancel
            </button>
            <button type="submit" className="btn-creator-save">
              <Sparkles size={16} aria-hidden="true" />
              <span>{editingPlanet ? 'Save Planet Changes' : 'Create Planet'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
