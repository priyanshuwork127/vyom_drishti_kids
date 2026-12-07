import { Pencil, Plus, Trash2 } from 'lucide-react';
import { PlanetSphere } from './PlanetArt';
import './PlanetSelector.css';

export default function PlanetSelector({
  planets,
  selectedPlanetId,
  onSelectPlanet,
  onOpenCreator,
  onEditCustomPlanet,
  onDeleteCustomPlanet,
}) {
  const activePlanet = planets.find((p) => p.id === selectedPlanetId);

  return (
    <section
      className="planet-selector-section"
      aria-label="Choose a planet to explore or create your own"
    >
      <div className="planet-selector-topbar">
        <span className="planet-selector-heading">
          Choose a Planet ({planets.length} worlds)
        </span>

        <button
          type="button"
          className="btn-create-planet"
          onClick={onOpenCreator}
        >
          <span aria-hidden="true">🌍</span>
          <Plus size={17} aria-hidden="true" />
          <span>Create Your Own Planet</span>
        </button>
      </div>

      <div className="planet-selector-grid" role="listbox" aria-label="Solar System and Custom Planets">
        {planets.map((planet) => {
          const isSelected = planet.id === selectedPlanetId;

          return (
            <button
              key={planet.id}
              type="button"
              role="option"
              aria-selected={isSelected}
              className={`planet-selector-btn ${planet.isCustom ? 'is-custom' : ''} ${
                isSelected ? 'is-selected' : ''
              }`}
              onClick={() => onSelectPlanet(planet.id)}
              aria-label={`Select ${planet.name}, ${
                planet.isCustom ? 'Custom Planet' : `planet ${planet.order} from the Sun`
              }, ${planet.type}`}
            >
              <span className="planet-selector-order">
                {planet.isCustom ? '★ Custom' : `#${planet.order}`}
              </span>
              <div className="planet-selector-thumb">
                <PlanetSphere planet={planet} size={40} />
              </div>
              <span className="planet-selector-name">{planet.name}</span>
              <span className="planet-selector-type">{planet.type}</span>
            </button>
          );
        })}
      </div>

      {activePlanet?.isCustom && (
        <div className="custom-planet-actions-bar">
          <span className="custom-planet-actions-label">
            Exploring your custom planet: <strong>{activePlanet.name}</strong>
          </span>

          <div className="custom-planet-action-btns">
            <button
              type="button"
              className="btn-custom-edit"
              onClick={() => onEditCustomPlanet(activePlanet)}
            >
              <Pencil size={14} aria-hidden="true" />
              <span>Edit Planet</span>
            </button>

            <button
              type="button"
              className="btn-custom-delete"
              onClick={() => onDeleteCustomPlanet(activePlanet.id)}
            >
              <Trash2 size={14} aria-hidden="true" />
              <span>Delete Planet</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
