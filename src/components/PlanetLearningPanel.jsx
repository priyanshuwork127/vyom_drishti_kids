import { BookOpen, Calculator, Lightbulb, Orbit, Sparkles, Weight } from 'lucide-react';
import { GRAVITATIONAL_CONSTANT } from '../simulation/gravity';
import { SUN_MASS_KG } from '../simulation/orbitalMechanics';
import { formatMassScientific } from '../simulation/planetSimulation';
import './PlanetLearningPanel.css';

function getSimpleGravityInsight(planet, experiment) {
  const { ratios, modifiedGravity } = experiment;
  if (Math.abs(ratios.massRatio - 1) <= 0.02 && Math.abs(ratios.radiusRatio - 1) <= 0.02) {
    return `${planet.name} has ${modifiedGravity.earthRelativeG.toFixed(2)}× Earth's gravity. A 60 kg astronaut still has 60 kg of mass, and feels a weight pull of ${modifiedGravity.weightNewtons.toFixed(0)} N.`;
  }

  const parts = [];
  if (ratios.massRatio > 1.02) {
    parts.push('Adding more mass packs extra gravitational pull into the planet.');
  } else if (ratios.massRatio < 0.98) {
    parts.push('Lowering the planet’s mass weakens its gravitational pull.');
  }

  if (ratios.radiusRatio < 0.98) {
    parts.push('Shrinking the radius brings the surface closer to the center, making gravity much stronger!');
  } else if (ratios.radiusRatio > 1.02) {
    parts.push('Making the radius wider puts the surface farther from the center, which weakens gravity quickly!');
  }

  parts.push(
    `Result: a 60 kg person keeps 60 kg of mass, while their weight becomes ${modifiedGravity.weightNewtons.toFixed(0)} N (${modifiedGravity.earthRelativeG.toFixed(2)}× Earth gravity).`
  );
  return parts.join(' ');
}

function getSimpleOrbitInsight(experiment) {
  const { modifiedOrbit, ratios } = experiment;
  if (modifiedOrbit.trajectoryType === 'escape') {
    return 'Whoa—this planet is moving faster than escape speed! The Sun’s gravity cannot pull it back into a loop, so it flies out into deep space.';
  }
  if (modifiedOrbit.trajectoryType === 'outer-ellipse') {
    return 'Moving faster than circular orbit speed flings the planet outward into a wide oval path. As it climbs away from the Sun, it slows down, then speeds up as it swings back!';
  }
  if (modifiedOrbit.trajectoryType === 'inner-ellipse') {
    return 'Moving slower than circular orbit speed lets the Sun pull the planet closer on the far side, creating an inward oval path where it zooms fastest near the Sun!';
  }
  if (ratios.distanceRatio > 1.02) {
    return 'Farther from the Sun, gravity is weaker, so a circular orbit needs less speed and takes much longer to complete a year.';
  }
  if (ratios.distanceRatio < 0.98) {
    return 'Closer to the Sun, gravity pulls much harder, so a planet must travel faster just to stay in a steady circle!';
  }
  return 'At circular orbit speed, the Sun’s inward gravity and the planet’s forward motion stay perfectly balanced in a steady loop.';
}

export default function PlanetLearningPanel({
  planet,
  experiment,
  mode,
  onChangeMode,
}) {
  const { modifiedParams, modifiedGravity, modifiedOrbit } = experiment;

  return (
    <section className="learning-panel-card" aria-labelledby="learning-panel-heading">
      <div className="learning-header">
        <div>
          <div className="learning-eyebrow">
            <BookOpen size={13} aria-hidden="true" />
            <span>Learning Panel • Simplified Physics Model</span>
          </div>
          <h2 id="learning-panel-heading" className="learning-title">
            Why Did That Happen?
          </h2>
        </div>

        <div className="mode-switch-group" role="group" aria-label="Learning explanation mode">
          <button
            type="button"
            className={`mode-switch-btn ${mode === 'simple' ? 'is-active' : ''}`}
            onClick={() => onChangeMode('simple')}
            aria-pressed={mode === 'simple'}
          >
            <Sparkles size={14} aria-hidden="true" />
            <span>Simple Mode</span>
          </button>
          <button
            type="button"
            className={`mode-switch-btn ${mode === 'advanced' ? 'is-active' : ''}`}
            onClick={() => onChangeMode('advanced')}
            aria-pressed={mode === 'advanced'}
          >
            <Calculator size={14} aria-hidden="true" />
            <span>Advanced Mode</span>
          </button>
        </div>
      </div>

      {mode === 'simple' ? (
        <div className="learning-cards-grid">
          <article className="learning-item">
            <h3 className="learning-item-title">
              <Weight size={18} color="#fb7185" aria-hidden="true" />
              <span>Why Gravity & Weight Change</span>
            </h3>
            <p className="learning-item-text">
              {getSimpleGravityInsight(planet, experiment)}
            </p>
          </article>

          <article className="learning-item">
            <h3 className="learning-item-title">
              <Orbit size={18} color="#22d3ee" aria-hidden="true" />
              <span>Why Speed & Distance Shape the Orbit</span>
            </h3>
            <p className="learning-item-text">
              {getSimpleOrbitInsight(experiment)}
            </p>
          </article>

          <article className="learning-item">
            <h3 className="learning-item-title">
              <Lightbulb size={18} color="#facc15" aria-hidden="true" />
              <span>Would you weigh more or less on {planet.name}?</span>
            </h3>
            <p className="learning-item-text">
              {modifiedGravity.earthRelativeG > 1.03
                ? `You would weigh MORE here! Because gravity is ${modifiedGravity.earthRelativeG.toFixed(2)}× Earth’s, a 60 kg person feels ${modifiedGravity.weightNewtons.toFixed(0)} N instead of 588 N—yet their mass stays 60 kg!`
                : modifiedGravity.earthRelativeG < 0.97
                  ? `You would weigh LESS here! Because gravity is ${modifiedGravity.earthRelativeG.toFixed(2)}× Earth’s, a 60 kg person feels ${modifiedGravity.weightNewtons.toFixed(0)} N instead of 588 N—yet their mass stays 60 kg!`
                  : `You would weigh almost the SAME as on Earth (${modifiedGravity.weightNewtons.toFixed(0)} N for a 60 kg person), and mass is always 60 kg!`}
            </p>
          </article>

          <article className="learning-item">
            <h3 className="learning-item-title">
              <Sparkles size={18} color="#c084fc" aria-hidden="true" />
              <span>What happens if {planet.name} becomes twice as heavy?</span>
            </h3>
            <p className="learning-item-text">
              Doubling planet mass without changing its radius doubles surface gravity to{' '}
              <strong>{(modifiedGravity.gravityMs2 * 2).toFixed(2)} m/s²</strong> (and doubles a 60 kg person’s weight to{' '}
              <strong>{(modifiedGravity.weightNewtons * 2).toFixed(0)} N</strong>)! Meanwhile, a circular orbit at{' '}
              {(modifiedOrbit.circularSpeedMs / 1000).toFixed(2)} km/s moves{' '}
              {modifiedOrbit.circularSpeedMs > 30500
                ? 'faster around the Sun than Earth (29.8 km/s).'
                : modifiedOrbit.circularSpeedMs < 29000
                  ? 'slower around the Sun than Earth (29.8 km/s).'
                  : 'at about the same speed as Earth (29.8 km/s).'}
            </p>
          </article>
        </div>
      ) : (
        <div className="learning-cards-grid">
          <article className="learning-item">
            <h3 className="learning-item-title">
              <Weight size={18} color="#fb7185" aria-hidden="true" />
              <span>Surface Gravity (SI Units)</span>
            </h3>
            <p className="learning-item-text">
              Gravity increases linearly with planet mass <strong>M</strong> and drops with the inverse square of radius <strong>R²</strong>.
            </p>
            <div className="learning-formula-box">
              g = G · M / R²
              <br />
              G = {GRAVITATIONAL_CONSTANT.toExponential(4)} m³·kg⁻¹·s⁻²
              <br />
              M = {formatMassScientific(modifiedParams.massKg)}, R = {modifiedParams.radiusM.toExponential(3)} m
              <br />
              g = {modifiedGravity.gravityMs2.toFixed(3)} m/s² ({modifiedGravity.earthRelativeG.toFixed(3)} g₀)
            </div>
          </article>

          <article className="learning-item">
            <h3 className="learning-item-title">
              <Calculator size={18} color="#facc15" aria-hidden="true" />
              <span>Gravitational Weight Force</span>
            </h3>
            <p className="learning-item-text">
              Weight is a force measured in Newtons (N), separate from invariant inertial mass <strong>m</strong> (kg).
            </p>
            <div className="learning-formula-box">
              W = m · g
              <br />
              m = {modifiedGravity.personMassKg} kg, g = {modifiedGravity.gravityMs2.toFixed(3)} m/s²
              <br />
              W = {modifiedGravity.weightNewtons.toFixed(2)} N
            </div>
          </article>

          <article className="learning-item">
            <h3 className="learning-item-title">
              <Orbit size={18} color="#22d3ee" aria-hidden="true" />
              <span>Circular Reference Orbit</span>
            </h3>
            <p className="learning-item-text">
              At distance <strong>r</strong>, circular speed balances centripetal acceleration with solar gravity.
            </p>
            <div className="learning-formula-box">
              v_circ = √(G · M☉ / r) = {modifiedOrbit.circularSpeedMs.toFixed(1)} m/s ({(modifiedOrbit.circularSpeedMs / 1000).toFixed(2)} km/s)
              <br />
              T_circ = 2π · √(r³ / (G · M☉)) = {modifiedOrbit.circularPeriodSeconds.toExponential(3)} s
              <br />
              M☉ = {SUN_MASS_KG.toExponential(4)} kg, r₀ = {modifiedParams.distanceM.toExponential(3)} m
            </div>
          </article>

          <article className="learning-item">
            <h3 className="learning-item-title">
              <Sparkles size={18} color="#c084fc" aria-hidden="true" />
              <span>Arbitrary-Velocity Conic Trajectory</span>
            </h3>
            <p className="learning-item-text">
              Changing initial tangential velocity <strong>v₀</strong> alters specific orbital energy <strong>ε</strong> and eccentricity <strong>e</strong>.
            </p>
            <div className="learning-formula-box">
              ε = v₀²/2 − G·M☉/r₀ = {modifiedOrbit.specificEnergyJPerKg.toExponential(3)} J/kg
              <br />
              v₀ = {modifiedParams.velocityMs.toFixed(1)} m/s | v_esc = {modifiedOrbit.escapeSpeedMs.toFixed(1)} m/s
              <br />
              e = {modifiedOrbit.eccentricity.toFixed(4)} | {modifiedOrbit.isBound ? `a = ${modifiedOrbit.semiMajorAxisM.toExponential(3)} m` : 'Unbound Escape Trajectory'}
            </div>
          </article>
        </div>
      )}
    </section>
  );
}

