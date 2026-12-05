import {
  ArrowDownUp,
  Clock,
  Compass,
  Orbit,
  Ruler,
  Sparkles,
  Sun,
  Weight,
} from 'lucide-react';
import './PlanetDetailsCard.css';

export default function PlanetDetailsCard({ planet, onComparePlanet }) {
  const { metrics } = planet;

  return (
    <article className="details-card" aria-labelledby="selected-planet-name">
      <div>
        <div className="details-header">
          <div>
            <div className="details-order-pill">
              <Compass size={13} aria-hidden="true" />
              <span>
                Planet #{planet.order} • {planet.type}
              </span>
            </div>
            <h2 id="selected-planet-name" className="details-title">
              {planet.name}
            </h2>
            <p className="details-tagline">{planet.tagline}</p>
          </div>

          <button
            type="button"
            className="details-compare-btn"
            onClick={() => onComparePlanet(planet.id)}
          >
            <ArrowDownUp size={15} aria-hidden="true" />
            <span>Compare {planet.name}</span>
          </button>
        </div>

        <p className="details-description">{planet.description}</p>

        <div className="details-metrics-grid">
          <div className="metric-box">
            <div className="metric-label">
              <Ruler size={14} color="#22d3ee" aria-hidden="true" />
              <span>Diameter</span>
            </div>
            <div className="metric-value">{metrics.diameterDisplay}</div>
          </div>

          <div className="metric-box">
            <div className="metric-label">
              <Weight size={14} color="#fb7185" aria-hidden="true" />
              <span>Gravity</span>
            </div>
            <div className="metric-value">{metrics.gravityDisplay}</div>
          </div>

          <div className="metric-box metric-box--wide">
            <div className="metric-label">
              <Sun size={14} color="#facc15" aria-hidden="true" />
              <span>Distance from Sun</span>
            </div>
            <div className="metric-value">{metrics.distanceDisplay}</div>
          </div>

          <div className="metric-box">
            <div className="metric-label">
              <Orbit size={14} color="#a855f7" aria-hidden="true" />
              <span>Orbital Period</span>
            </div>
            <div className="metric-value">{metrics.orbitalPeriodDisplay}</div>
          </div>

          <div className="metric-box">
            <div className="metric-label">
              <Clock size={14} color="#2dd4bf" aria-hidden="true" />
              <span>Rotation Period</span>
            </div>
            <div className="metric-value">{metrics.rotationPeriodDisplay}</div>
          </div>
        </div>
      </div>

      <div className="details-fun-fact">
        <Sparkles size={18} color="#fde047" style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
        <span>
          <strong>Explorer Fact:</strong> {planet.funFact}
        </span>
      </div>
    </article>
  );
}
