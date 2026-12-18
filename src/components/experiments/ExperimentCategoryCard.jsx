import { ArrowRight, Globe, Orbit, Rocket, Satellite } from 'lucide-react';

function renderCategoryIcon(illustration) {
  switch (illustration) {
    case 'planet':
      return <Globe size={28} color="#fbbf24" aria-hidden="true" />;
    case 'satellite':
      return <Satellite size={28} color="#38bdf8" aria-hidden="true" />;
    case 'rocket':
      return <Rocket size={28} color="#34d399" aria-hidden="true" />;
    case 'solar':
    default:
      return <Orbit size={28} color="#c084fc" aria-hidden="true" />;
  }
}

export default function ExperimentCategoryCard({ category, experimentCount, onExplore }) {
  return (
    <article className={`exp-cat-card accent-${category.accent}`}>
      <div>
        <div
          style={{
            width: 52,
            height: 52,
            borderRadius: 16,
            background: 'rgba(15, 23, 42, 0.72)',
            border: '1px solid rgba(148, 163, 184, 0.25)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {renderCategoryIcon(category.illustration)}
        </div>
        <h3 className="exp-cat-title">{category.title}</h3>
        <p className="exp-cat-desc">{category.description}</p>
      </div>

      <div className="exp-cat-footer">
        <span className="exp-count-pill">
          {experimentCount} {experimentCount === 1 ? 'Experiment' : 'Experiments'}
        </span>
        <button
          type="button"
          className="exp-link-btn"
          onClick={() => onExplore(category.id)}
        >
          <span>Explore</span>
          <ArrowRight size={15} aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}

