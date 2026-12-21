import { Bookmark, FolderOpen, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { evaluateRocketPerformance } from '../simulation/rocketPhysics';
import './SavedRocketsPanel.css';

export default function SavedRocketsPanel({
  savedRockets,
  editingRocketId,
  isConfigValid,
  feedbackMessage,
  onSaveCurrent,
  onSaveAsNew,
  onLoadRocket,
  onDeleteRocket,
  onResetConfigurator,
  catalog,
}) {
  return (
    <section className="saved-rockets-section" aria-labelledby="saved-rockets-heading">
      <div className="saved-rockets-header">
        <div>
          <div className="saved-rockets-eyebrow">
            <Bookmark size={13} aria-hidden="true" />
            <span>Hangar Storage • Saved Designs</span>
          </div>
          <h2 id="saved-rockets-heading" className="saved-rockets-title">
            Your Saved Rockets ({savedRockets.length})
          </h2>
        </div>

        <div className="saved-rockets-actions">
          <button
            type="button"
            className="btn-save-rocket"
            onClick={onSaveCurrent}
            disabled={!isConfigValid}
          >
            <Bookmark size={15} aria-hidden="true" />
            <span>{editingRocketId ? 'Save Changes' : 'Save Rocket'}</span>
          </button>

          {editingRocketId && (
            <button
              type="button"
              className="btn-save-new-rocket"
              onClick={onSaveAsNew}
              disabled={!isConfigValid}
            >
              <Plus size={15} aria-hidden="true" />
              <span>Save as New</span>
            </button>
          )}

          <button
            type="button"
            className="btn-save-new-rocket"
            onClick={onResetConfigurator}
          >
            <RotateCcw size={14} aria-hidden="true" />
            <span>Reset Configurator</span>
          </button>
        </div>
      </div>

      {feedbackMessage && (
        <div className="saved-rockets-feedback" role="status" aria-live="polite">
          {feedbackMessage}
        </div>
      )}

      {savedRockets.length === 0 ? (
        <div className="saved-rockets-empty">
          No saved rockets yet. Design a rocket above and click &ldquo;Save Rocket&rdquo; to keep it in your hangar!
        </div>
      ) : (
        <div className="saved-rockets-grid">
          {savedRockets.map((record) => {
            const perf = evaluateRocketPerformance(record.config, catalog);
            const isEditing = record.id === editingRocketId;

            return (
              <article
                key={record.id}
                className={`saved-rocket-card ${isEditing ? 'is-editing' : ''}`}
              >
                <div>
                  <div className="saved-rocket-top">
                    <span
                      className="saved-rocket-swatch"
                      style={{ backgroundColor: record.config.color }}
                      aria-hidden="true"
                    />
                    <h3 className="saved-rocket-name">{record.config.name}</h3>
                  </div>

                  <p className="saved-rocket-meta">
                    {perf.parts.bodyType.name} • {record.config.stages}{' '}
                    {record.config.stages === 1 ? 'stage' : 'stages'}
                    <br />
                    Thrust: {record.config.engineThrustKn.toLocaleString()} kN • TWR:{' '}
                    {perf.metrics.twr.toFixed(2)} ({perf.readiness.status})
                  </p>
                </div>

                <div className="saved-rocket-btns">
                  <button
                    type="button"
                    className="btn-rocket-load"
                    onClick={() => onLoadRocket(record)}
                  >
                    <FolderOpen size={14} aria-hidden="true" />
                    <span>{isEditing ? 'Loaded' : 'Load / Edit'}</span>
                  </button>

                  <button
                    type="button"
                    className="btn-rocket-delete"
                    onClick={() => onDeleteRocket(record.id)}
                  >
                    <Trash2 size={14} aria-hidden="true" />
                    <span>Delete</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

