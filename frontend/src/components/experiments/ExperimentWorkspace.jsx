import { useCallback, useState } from 'react';
import { ArrowLeft, Bookmark, CheckCircle2, Clock } from 'lucide-react';
import { EXPERIMENT_CATEGORIES } from '../../data/experimentsDemoData';
import { useExperiments } from '../../context/ExperimentContext';
import ExperimentInstructions from './ExperimentInstructions';
import ExperimentResults from './ExperimentResults';
import ObservationPanel from './ObservationPanel';
import PlanetExperimentSim from './workspaces/PlanetExperimentSim';
import SatelliteExperimentSim from './workspaces/SatelliteExperimentSim';
import RocketExperimentSim from './workspaces/RocketExperimentSim';
import SolarSystemExperimentSim from './workspaces/SolarSystemExperimentSim';

export default function ExperimentWorkspace({ experiment, onBack }) {
  const {
    completedExperimentIds,
    savedExperimentIds,
    observations,
    toggleExperimentCompleted,
    toggleSaveExperiment,
    addObservation,
    deleteObservation,
  } = useExperiments();

  const [summary, setSummary] = useState(null);
  const handleSummaryChange = useCallback((nextSummary) => {
    setSummary(nextSummary);
  }, []);

  if (!experiment) return null;

  const category = EXPERIMENT_CATEGORIES.find((c) => c.id === experiment.categoryId);
  const isCompleted = completedExperimentIds.includes(experiment.id);
  const isSaved = savedExperimentIds.includes(experiment.id);

  const renderSimulationWorkspace = () => {
    const type = experiment.workspaceType;
    if (type === 'planet-gravity' || type === 'planet-orbit' || type === 'planet-build') {
      return <PlanetExperimentSim workspaceType={type} onSummaryChange={handleSummaryChange} />;
    }
    if (type === 'satellite-altitude' || type === 'satellite-design') {
      return <SatelliteExperimentSim workspaceType={type} onSummaryChange={handleSummaryChange} />;
    }
    if (type === 'rocket-launch' || type === 'rocket-stages') {
      return <RocketExperimentSim workspaceType={type} onSummaryChange={handleSummaryChange} />;
    }
    return <SolarSystemExperimentSim onSummaryChange={handleSummaryChange} />;
  };

  const isSolarWorkspace = experiment.workspaceType === 'solar-system';

  return (
    <div>
      <div style={{ marginBottom: '1rem' }}>
        <button type="button" className="exp-back-btn" onClick={onBack}>
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Back to Experiments</span>
        </button>
      </div>

      <header className="exp-workspace-header">
        <div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.35rem' }}>
            <span className="exp-pill">{category?.title || 'Space Experiment'}</span>
            <span className="exp-pill">{experiment.difficulty}</span>
            <span className="exp-pill">
              <Clock size={12} aria-hidden="true" />
              <span>{experiment.estimatedDuration}</span>
            </span>
          </div>
          <h1 className="exp-workspace-title">{experiment.title}</h1>
          <p className="exp-workspace-objective">{experiment.objective}</p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
          <button
            type="button"
            className="exp-secondary-btn"
            onClick={() => toggleSaveExperiment(experiment.id)}
          >
            <Bookmark size={16} fill={isSaved ? 'currentColor' : 'none'} aria-hidden="true" />
            <span>{isSaved ? 'Saved' : 'Save Experiment'}</span>
          </button>

          <button
            type="button"
            className="exp-primary-btn"
            disabled={isCompleted}
            onClick={() => toggleExperimentCompleted(experiment.id, summary)}
          >
            <CheckCircle2 size={16} aria-hidden="true" />
            <span>{isCompleted ? 'Completed!' : 'Mark Complete'}</span>
          </button>
        </div>
      </header>

      {isSolarWorkspace ? (
        <div style={{ display: 'grid', gap: '1.25rem', marginBottom: '1.5rem' }}>
          <ExperimentInstructions
            objective={experiment.objective}
            instructions={experiment.instructions}
          />
          {renderSimulationWorkspace()}
        </div>
      ) : (
        <div className="exp-workspace-grid">
          {renderSimulationWorkspace()}
          <ExperimentInstructions
            objective={experiment.objective}
            instructions={experiment.instructions}
          />
        </div>
      )}

      <div className="exp-bottom-grid">
        <ExperimentResults summary={summary} />
        <ObservationPanel
          experimentId={experiment.id}
          experimentTitle={experiment.title}
          summary={summary}
          observations={observations}
          onAddObservation={addObservation}
          onDeleteObservation={deleteObservation}
        />
      </div>
    </div>
  );
}

