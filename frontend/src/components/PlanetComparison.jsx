import { ArrowLeftRight, Ruler, Scale, Sparkles } from 'lucide-react';
import { MAX_PLANET_DIAMETER_KM } from '../data/planetsData';
import { PlanetSphere } from './PlanetArt';
import './PlanetComparison.css';

function buildInsights(planetA, planetB) {
  if (planetA.id === planetB.id) {
    return [`You selected ${planetA.name} on both sides—pick a second planet to compare!`];
  }

  const insights = [];
  const larger =
    planetA.metrics.diameterKm >= planetB.metrics.diameterKm ? planetA : planetB;
  const smaller = larger.id === planetA.id ? planetB : planetA;
  const sizeRatio = (
    larger.metrics.diameterKm / smaller.metrics.diameterKm
  ).toFixed(2);
  insights.push(`${larger.name} is ${sizeRatio}× wider than ${smaller.name}!`);

  if (Math.abs(planetA.metrics.gravityMs2 - planetB.metrics.gravityMs2) < 0.05) {
    insights.push(`${planetA.name} and ${planetB.name} have nearly identical gravity!`);
  } else {
    const heavier =
      planetA.metrics.gravityMs2 > planetB.metrics.gravityMs2 ? planetA : planetB;
    const lighter = heavier.id === planetA.id ? planetB : planetA;
    const gravityRatio = (
      heavier.metrics.gravityMs2 / lighter.metrics.gravityMs2
    ).toFixed(2);
    insights.push(
      `Gravity on ${heavier.name} is ${gravityRatio}× stronger than on ${lighter.name}.`
    );
  }

  const farther =
    planetA.metrics.distanceMillionKm > planetB.metrics.distanceMillionKm
      ? planetA
      : planetB;
  const closer = farther.id === planetA.id ? planetB : planetA;
  insights.push(`${farther.name} orbits farther from the Sun than ${closer.name}.`);

  return insights;
}

export default function PlanetComparison({
  planets,
  planetAId,
  planetBId,
  onChangePlanetA,
  onChangePlanetB,
  onSwapPlanets,
}) {
  const planetA = planets.find((p) => p.id === planetAId) || planets[2];
  const planetB = planets.find((p) => p.id === planetBId) || planets[4];

  const maxDiameterKm = Math.max(
    MAX_PLANET_DIAMETER_KM,
    ...planets.map((p) => p.metrics.diameterKm)
  );
  const widthPercentA = Math.max(
    4,
    Math.round((planetA.metrics.diameterKm / maxDiameterKm) * 1000) / 10
  );
  const widthPercentB = Math.max(
    4,
    Math.round((planetB.metrics.diameterKm / maxDiameterKm) * 1000) / 10
  );

  const insights = buildInsights(planetA, planetB);

  return (
    <section
      id="planet-comparison"
      className="comparison-section"
      aria-labelledby="comparison-heading"
    >
      <div className="comparison-header">
        <div>
          <div className="comparison-eyebrow">
            <Scale size={14} aria-hidden="true" />
            <span>Compare Two Planets</span>
          </div>
          <h2 id="comparison-heading" className="comparison-title">
            Side-by-Side Planet Explorer
          </h2>
          <p className="comparison-subtitle">
            Pick any two planets to see how their sizes, gravity, and orbits match up!
          </p>
        </div>
      </div>

      <div className="comparison-controls">
        <div className="compare-select-field">
          <label htmlFor="compare-planet-a" className="compare-select-label">
            First Planet
          </label>
          <select
            id="compare-planet-a"
            className="compare-select"
            value={planetA.id}
            onChange={(e) => onChangePlanetA(e.target.value)}
          >
            {planets.map((planet) => (
              <option key={planet.id} value={planet.id}>
                {planet.isCustom ? '★' : `#${planet.order}`} {planet.name}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          className="btn-swap-planets"
          onClick={onSwapPlanets}
          aria-label={`Swap ${planetA.name} and ${planetB.name}`}
        >
          <ArrowLeftRight size={16} aria-hidden="true" />
          <span>Swap</span>
        </button>

        <div className="compare-select-field">
          <label htmlFor="compare-planet-b" className="compare-select-label">
            Second Planet
          </label>
          <select
            id="compare-planet-b"
            className="compare-select"
            value={planetB.id}
            onChange={(e) => onChangePlanetB(e.target.value)}
          >
            {planets.map((planet) => (
              <option key={planet.id} value={planet.id}>
                {planet.isCustom ? '★' : `#${planet.order}`} {planet.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="comparison-scale-panel">
        <div className="comparison-scale-header">
          <span className="comparison-scale-title">
            <Ruler size={17} color="#22d3ee" aria-hidden="true" />
            <span>True Diameter Scale Comparison</span>
          </span>
          <span className="comparison-scale-note">
            Bar lengths show actual diameter scale (unlike the illustrative icons below)
          </span>
        </div>

        <div className="scale-bars">
          <div className="scale-bar-row">
            <span className="scale-bar-name">{planetA.name}</span>
            <div className="scale-bar-track" aria-hidden="true">
              <div
                className="scale-bar-fill"
                style={{
                  width: `${widthPercentA}%`,
                  background: `linear-gradient(90deg, ${planetA.visual.baseColor}, ${planetA.visual.highlightColor})`,
                }}
              />
            </div>
            <span className="scale-bar-value">{planetA.metrics.diameterDisplay}</span>
          </div>

          <div className="scale-bar-row">
            <span className="scale-bar-name">{planetB.name}</span>
            <div className="scale-bar-track" aria-hidden="true">
              <div
                className="scale-bar-fill"
                style={{
                  width: `${widthPercentB}%`,
                  background: `linear-gradient(90deg, ${planetB.visual.baseColor}, ${planetB.visual.highlightColor})`,
                }}
              />
            </div>
            <span className="scale-bar-value">{planetB.metrics.diameterDisplay}</span>
          </div>
        </div>
      </div>

      <div className="comparison-cards-grid">
        {[planetA, planetB].map((planet, index) => (
          <article key={`${planet.id}-${index}`} className="compare-planet-card">
            <div className="compare-planet-head">
              <PlanetSphere planet={planet} size={58} />
              <div>
                <h3 className="compare-planet-name">{planet.name}</h3>
                <span className="compare-planet-type">
                  {planet.isCustom ? '★ Custom' : `#${planet.order}`} • {planet.type} • Illustrative icon
                </span>
              </div>
            </div>

            <div className="compare-metrics-list">
              <div className="compare-metric-row">
                <span className="compare-metric-key">Diameter</span>
                <span className="compare-metric-val">{planet.metrics.diameterDisplay}</span>
              </div>
              <div className="compare-metric-row">
                <span className="compare-metric-key">Gravity</span>
                <span className="compare-metric-val">{planet.metrics.gravityDisplay}</span>
              </div>
              <div className="compare-metric-row">
                <span className="compare-metric-key">Distance from Sun</span>
                <span className="compare-metric-val">{planet.metrics.distanceDisplay}</span>
              </div>
              <div className="compare-metric-row">
                <span className="compare-metric-key">Orbital Period</span>
                <span className="compare-metric-val">{planet.metrics.orbitalPeriodDisplay}</span>
              </div>
              <div className="compare-metric-row">
                <span className="compare-metric-key">Rotation Period</span>
                <span className="compare-metric-val">{planet.metrics.rotationPeriodDisplay}</span>
              </div>
            </div>
          </article>
        ))}
      </div>

      <div className="comparison-insights" aria-label="Comparison highlights">
        {insights.map((text) => (
          <span key={text} className="insight-pill">
            <Sparkles size={15} color="#fde047" aria-hidden="true" />
            <span>{text}</span>
          </span>
        ))}
      </div>
    </section>
  );
}
