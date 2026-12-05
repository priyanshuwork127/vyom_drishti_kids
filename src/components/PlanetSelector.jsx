import { PlanetSphere } from './PlanetArt';
import './PlanetSelector.css';

export default function PlanetSelector({ planets, selectedPlanetId, onSelectPlanet }) {
  return (
    <section
      className="planet-selector-section"
      aria-label="Choose a planet to explore"
    >
      <div className="planet-selector-grid" role="listbox" aria-label="Solar System Planets">
        {planets.map((planet) => {
          const isSelected = planet.id === selectedPlanetId;

          return (
            <button
              key={planet.id}
              type="button"
              role="option"
              aria-selected={isSelected}
              className={`planet-selector-btn ${isSelected ? 'is-selected' : ''}`}
              onClick={() => onSelectPlanet(planet.id)}
              aria-label={`Select ${planet.name}, planet ${planet.order} from the Sun, ${planet.type}`}
            >
              <span className="planet-selector-order">#{planet.order}</span>
              <div className="planet-selector-thumb">
                <PlanetSphere planet={planet} size={40} />
              </div>
              <span className="planet-selector-name">{planet.name}</span>
              <span className="planet-selector-type">{planet.type}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
