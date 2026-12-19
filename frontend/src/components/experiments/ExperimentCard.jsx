import { Bookmark, CheckCircle2, Clock, FlaskConical, Star } from 'lucide-react';
import { EXPERIMENT_CATEGORIES } from '../../data/experimentsDemoData';
import ExperimentCoverIllustration from './ExperimentCoverIllustration';

export default function ExperimentCard({
  experiment,
  isSaved = false,
  isCompleted = false,
  onStart,
  onToggleSave,
}) {
  const category = EXPERIMENT_CATEGORIES.find((c) => c.id === experiment.categoryId);

  return (
    <article className="exp-card">
      <div className="exp-card-media">
        <ExperimentCoverIllustration
          categoryId={experiment.categoryId}
          coverImageUrl={experiment.coverImageUrl}
          title={experiment.title}
        />
        <div className="exp-card-badges">
          <span className="exp-pill">{category?.shortName || 'Space Lab'}</span>
          <div style={{ display: 'flex', gap: '0.35rem' }}>
            {experiment.featured && (
              <span className="exp-pill is-featured">
                <Star size={12} aria-hidden="true" />
                <span>Featured</span>
              </span>
            )}
            {isCompleted && (
              <span className="exp-pill is-done">
                <CheckCircle2 size={12} aria-hidden="true" />
                <span>Done</span>
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="exp-card-body">
        <h3 className="exp-card-title">{experiment.title}</h3>
        <p className="exp-card-desc">{experiment.shortDescription}</p>

        <div className="exp-card-meta">
          <span>Level: {experiment.difficulty}</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
            <Clock size={13} aria-hidden="true" />
            <span>{experiment.estimatedDuration}</span>
          </span>
        </div>

        <div className="exp-card-actions">
          <button
            type="button"
            className="exp-primary-btn"
            style={{ flex: 1 }}
            onClick={() => onStart(experiment)}
          >
            <FlaskConical size={16} aria-hidden="true" />
            <span>Start Experiment</span>
          </button>

          {onToggleSave && (
            <button
              type="button"
              className={`exp-icon-btn ${isSaved ? 'is-saved' : ''}`}
              onClick={() => onToggleSave(experiment.id)}
              aria-label={isSaved ? 'Remove from saved experiments' : 'Save experiment'}
              title={isSaved ? 'Saved' : 'Save experiment'}
            >
              <Bookmark size={16} fill={isSaved ? 'currentColor' : 'none'} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

