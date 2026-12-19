import { useState } from 'react';
import { Check, Sliders } from 'lucide-react';
import { CUSTOM_PLANET_COLORS } from '../data/customPlanetsStorage';
import { AU_IN_METERS } from '../simulation/orbitalMechanics';
import './PlaygroundPlanetEditor.css';

export default function PlaygroundPlanetEditor({ body, onApplyBodyEdit }) {
  const [name, setName] = useState(body.name);
  const [massKg, setMassKg] = useState(String(body.massKg.toExponential(4)));
  const [radiusKm, setRadiusKm] = useState(String(Math.round(body.radiusM / 1000)));
  const [posXAu, setPosXAu] = useState((body.xM / AU_IN_METERS).toFixed(3));
  const [posYAu, setPosYAu] = useState((body.yM / AU_IN_METERS).toFixed(3));
  const [velXKmS, setVelXKmS] = useState((body.vxMs / 1000).toFixed(2));
  const [velYKmS, setVelYKmS] = useState((body.vyMs / 1000).toFixed(2));
  const [color, setColor] = useState(body.color);
  const [errorMsg, setErrorMsg] = useState('');

  const handleScaleMass = (multiplier) => {
    const current = Number(massKg);
    if (!Number.isFinite(current) || current <= 0) return;
    const scaled = Math.min(1e31, Math.max(1e18, current * multiplier));
    setMassKg(scaled.toExponential(4));
    onApplyBodyEdit(body.id, { massKg: scaled });
  };

  const handleScaleVelocity = (multiplier) => {
    const vx = Number(velXKmS);
    const vy = Number(velYKmS);
    if (!Number.isFinite(vx) || !Number.isFinite(vy)) return;
    const nextVx = vx * multiplier;
    const nextVy = vy * multiplier;
    setVelXKmS(nextVx.toFixed(2));
    setVelYKmS(nextVy.toFixed(2));
    onApplyBodyEdit(body.id, {
      vxMs: nextVx * 1000,
      vyMs: nextVy * 1000,
    });
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const trimmedName = name.trim();
    const parsedMass = Number(massKg);
    const parsedRadiusKm = Number(radiusKm);
    const parsedPosXAu = Number(posXAu);
    const parsedPosYAu = Number(posYAu);
    const parsedVelXKmS = Number(velXKmS);
    const parsedVelYKmS = Number(velYKmS);

    if (!trimmedName) {
      setErrorMsg('Please enter a planet name.');
      return;
    }
    if (!Number.isFinite(parsedMass) || parsedMass <= 0 || parsedMass > 1e32) {
      setErrorMsg('Please enter a positive finite mass in kg.');
      return;
    }
    if (!Number.isFinite(parsedRadiusKm) || parsedRadiusKm < 100 || parsedRadiusKm > 2000000) {
      setErrorMsg('Please enter a radius between 100 km and 2,000,000 km.');
      return;
    }
    if (
      !Number.isFinite(parsedPosXAu) ||
      !Number.isFinite(parsedPosYAu) ||
      Math.abs(parsedPosXAu) > 80 ||
      Math.abs(parsedPosYAu) > 80
    ) {
      setErrorMsg('Please enter Position X and Y between -80 AU and 80 AU.');
      return;
    }
    if (
      !Number.isFinite(parsedVelXKmS) ||
      !Number.isFinite(parsedVelYKmS) ||
      Math.abs(parsedVelXKmS) > 250 ||
      Math.abs(parsedVelYKmS) > 250
    ) {
      setErrorMsg('Please enter Velocity X and Y between -250 km/s and 250 km/s.');
      return;
    }

    setErrorMsg('');
    onApplyBodyEdit(body.id, {
      name: trimmedName,
      massKg: parsedMass,
      radiusM: parsedRadiusKm * 1000,
      xM: parsedPosXAu * AU_IN_METERS,
      yM: parsedPosYAu * AU_IN_METERS,
      vxMs: parsedVelXKmS * 1000,
      vyMs: parsedVelYKmS * 1000,
      color,
    });
  };

  return (
    <section className="editor-card" aria-labelledby="playground-editor-heading">
      <div className="editor-header">
        <div>
          <div className="editor-eyebrow">
            <Sliders size={12} aria-hidden="true" />
            <span>Edit Selected Body</span>
          </div>
          <h3 id="playground-editor-heading" className="editor-title">
            Change {body.name}’s Properties
          </h3>
        </div>
      </div>

      <form className="editor-form" onSubmit={handleSubmit} noValidate>
        <div className="editor-two-col">
          <div className="editor-field">
            <label htmlFor="pg-edit-name" className="editor-label">
              <span>Name</span>
            </label>
            <input
              id="pg-edit-name"
              type="text"
              maxLength={28}
              className="editor-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="editor-field">
            <label htmlFor="pg-edit-radius" className="editor-label">
              <span>Radius</span>
              <span className="editor-unit">km</span>
            </label>
            <input
              id="pg-edit-radius"
              type="number"
              className="editor-input"
              value={radiusKm}
              onChange={(e) => setRadiusKm(e.target.value)}
            />
          </div>
        </div>

        <div className="editor-field">
          <label htmlFor="pg-edit-mass" className="editor-label">
            <span>Mass</span>
            <span className="editor-unit">kg (SI)</span>
          </label>
          <input
            id="pg-edit-mass"
            type="text"
            inputMode="decimal"
            className="editor-input"
            value={massKg}
            onChange={(e) => setMassKg(e.target.value)}
          />
          <div className="editor-quick-row">
            <button type="button" className="editor-chip-btn" onClick={() => handleScaleMass(0.5)}>
              0.5× Mass
            </button>
            <button type="button" className="editor-chip-btn" onClick={() => handleScaleMass(2)}>
              2× Mass
            </button>
            <button type="button" className="editor-chip-btn" onClick={() => handleScaleMass(100)}>
              100× Mass
            </button>
            <button type="button" className="editor-chip-btn" onClick={() => handleScaleMass(1000)}>
              1,000× Mass
            </button>
          </div>
        </div>

        <div className="editor-two-col">
          <div className="editor-field">
            <label htmlFor="pg-edit-px" className="editor-label">
              <span>Position X</span>
              <span className="editor-unit">AU</span>
            </label>
            <input
              id="pg-edit-px"
              type="number"
              step="0.05"
              className="editor-input"
              value={posXAu}
              onChange={(e) => setPosXAu(e.target.value)}
            />
          </div>

          <div className="editor-field">
            <label htmlFor="pg-edit-py" className="editor-label">
              <span>Position Y</span>
              <span className="editor-unit">AU</span>
            </label>
            <input
              id="pg-edit-py"
              type="number"
              step="0.05"
              className="editor-input"
              value={posYAu}
              onChange={(e) => setPosYAu(e.target.value)}
            />
          </div>
        </div>

        <div className="editor-two-col">
          <div className="editor-field">
            <label htmlFor="pg-edit-vx" className="editor-label">
              <span>Velocity X</span>
              <span className="editor-unit">km/s</span>
            </label>
            <input
              id="pg-edit-vx"
              type="number"
              step="0.5"
              className="editor-input"
              value={velXKmS}
              onChange={(e) => setVelXKmS(e.target.value)}
            />
          </div>

          <div className="editor-field">
            <label htmlFor="pg-edit-vy" className="editor-label">
              <span>Velocity Y</span>
              <span className="editor-unit">km/s</span>
            </label>
            <input
              id="pg-edit-vy"
              type="number"
              step="0.5"
              className="editor-input"
              value={velYKmS}
              onChange={(e) => setVelYKmS(e.target.value)}
            />
          </div>
        </div>

        <div className="editor-quick-row">
          <button type="button" className="editor-chip-btn" onClick={() => handleScaleVelocity(0.75)}>
            0.75× Speed
          </button>
          <button type="button" className="editor-chip-btn" onClick={() => handleScaleVelocity(1.25)}>
            1.25× Speed
          </button>
          <button type="button" className="editor-chip-btn" onClick={() => handleScaleVelocity(1.5)}>
            1.5× Speed (Escape!)
          </button>
        </div>

        <div className="editor-field">
          <span className="editor-label">
            <span>Colour</span>
            <span className="editor-unit">{color}</span>
          </span>
          <div className="color-swatches-row">
            {CUSTOM_PLANET_COLORS.map((swatch) => {
              const active = color.toLowerCase() === swatch.hex.toLowerCase();
              return (
                <button
                  key={swatch.hex}
                  type="button"
                  className={`color-swatch-btn ${active ? 'is-active' : ''}`}
                  style={{ backgroundColor: swatch.hex }}
                  onClick={() => setColor(swatch.hex)}
                  aria-label={`Choose ${swatch.name}`}
                />
              );
            })}
            <input
              type="color"
              className="color-picker-input"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              aria-label="Pick custom colour"
            />
          </div>
        </div>

        {errorMsg && <p className="editor-error">{errorMsg}</p>}

        <button type="submit" className="editor-submit-btn">
          <Check size={16} aria-hidden="true" />
          <span>Apply to Simulation</span>
        </button>
      </form>
    </section>
  );
}

