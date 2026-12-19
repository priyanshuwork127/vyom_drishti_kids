import { ArrowLeft, Clock, FlaskConical } from 'lucide-react';
import { EXPERIMENT_CATEGORIES } from '../../data/experimentsDemoData';
import ExperimentCoverIllustration from '../experiments/ExperimentCoverIllustration';

export default function ExperimentPreview({ experiment, onClose }) {
  if (!experiment) return null;
  const category = EXPERIMENT_CATEGORIES.find((c) => c.id === experiment.categoryId);

  return (
    <div className="admin-panel-card" style={{ marginTop: '1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
        <h3 style={{ margin: 0, color: '#fff' }}>Kid View Preview (Safe Text Rendering)</h3>
        <button type="button" className="admin-btn-secondary" onClick={onClose}>
          <ArrowLeft size={15} aria-hidden="true" />
          <span>Close Preview</span>
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(220px, 320px) 1fr', gap: '1.25rem', alignItems: 'start' }}>
        <div style={{ borderRadius: 16, overflow: 'hidden', border: '1px solid rgba(148,163,184,0.25)', height: 170 }}>
          <ExperimentCoverIllustration
            categoryId={experiment.categoryId}
            coverImageUrl={experiment.coverImageUrl}
            title={experiment.title}
          />
        </div>

        <div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginBottom: '0.5rem' }}>
            <span className="admin-status-pill">{category?.title || experiment.categoryId}</span>
            <span className="admin-status-pill">{experiment.difficulty}</span>
            <span className="admin-status-pill">
              <Clock size={12} style={{ verticalAlign: 'text-bottom', marginRight: 4 }} aria-hidden="true" />
              {experiment.estimatedDuration}
            </span>
            <span className="admin-status-pill">Status: {experiment.status}</span>
          </div>

          <h4 style={{ margin: '0.35rem 0', fontSize: '1.35rem', color: '#fff' }}>
            {experiment.title}
          </h4>
          <p style={{ color: '#cbd5e1', margin: '0.35rem 0 0.75rem' }}>
            {experiment.shortDescription}
          </p>
          <p style={{ color: '#bae6fd', margin: '0 0 0.75rem' }}>
            <strong>Objective:</strong> {experiment.objective}
          </p>

          <strong style={{ color: '#fde047', fontSize: '0.9rem' }}>Instructions:</strong>
          <ol style={{ color: '#cbd5e1', marginTop: '0.35rem', paddingLeft: '1.2rem' }}>
            {(experiment.instructions || []).map((step, idx) => (
              <li key={`${idx}-${step.slice(0, 10)}`}>{step}</li>
            ))}
          </ol>

          <div style={{ marginTop: '0.85rem' }}>
            <span className="admin-btn-primary" style={{ display: 'inline-flex', pointerEvents: 'none' }}>
              <FlaskConical size={15} aria-hidden="true" />
              <span>Start Experiment</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

