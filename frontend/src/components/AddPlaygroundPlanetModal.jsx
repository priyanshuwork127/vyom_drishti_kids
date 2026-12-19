import { useEffect } from 'react';
import { Plus, Sparkles, X } from 'lucide-react';
import { PlanetSphere } from './PlanetArt';
import './AddPlaygroundPlanetModal.css';

export default function AddPlaygroundPlanetModal({
  savedCustomPlanets,
  activeBodyIds,
  onAddExistingPlanet,
  onCreateNewPlanet,
  onClose,
}) {
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="add-planet-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-planet-modal-title"
      onClick={onClose}
    >
      <div className="add-planet-dialog" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="add-planet-close"
          onClick={onClose}
          aria-label="Close add planet dialog"
        >
          <X size={18} />
        </button>

        <h2 id="add-planet-modal-title" className="add-planet-title">
          Add a Planet to the Playground
        </h2>
        <p className="add-planet-sub">
          Create a brand-new custom world or drop one of your saved planets from Planet Lab into this Solar System!
        </p>

        <button
          type="button"
          className="add-planet-create-cta"
          onClick={onCreateNewPlanet}
        >
          <span aria-hidden="true">🌍</span>
          <Sparkles size={16} aria-hidden="true" />
          <span>Create Your Own New Planet</span>
        </button>

        <div className="saved-list-heading">
          Your Saved Custom Planets ({savedCustomPlanets.length})
        </div>

        {savedCustomPlanets.length === 0 ? (
          <div className="saved-empty-note">
            No saved custom planets yet. Click &ldquo;Create Your Own New Planet&rdquo; above to design one!
          </div>
        ) : (
          <div className="saved-planets-list">
            {savedCustomPlanets.map((planet) => {
              const alreadyAdded = activeBodyIds.includes(planet.id);
              return (
                <div key={planet.id} className="saved-planet-row">
                  <div className="saved-planet-info">
                    <PlanetSphere planet={planet} size={36} />
                    <div>
                      <div className="saved-planet-name">{planet.name}</div>
                      <div className="saved-planet-meta">
                        {planet.metrics.distanceAu.toFixed(2)} AU • {planet.metrics.gravityMs2.toFixed(1)} m/s²
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="btn-add-existing"
                    disabled={alreadyAdded}
                    onClick={() => onAddExistingPlanet(planet)}
                  >
                    <Plus size={14} aria-hidden="true" />
                    <span>{alreadyAdded ? 'In Simulation' : 'Add to Orbit'}</span>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

