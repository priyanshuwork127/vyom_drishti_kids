import { Award, Bookmark, CheckCircle2, FlaskConical, Lightbulb, Trash2 } from 'lucide-react';
import { useExperiments } from '../../context/ExperimentContext';
import ExperimentCard from './ExperimentCard';

export default function MyExperimentsPage({ onStartExperiment, onOpenDiscovery }) {
  const {
    publishedExperiments,
    startedExperimentIds,
    completedExperimentIds,
    recentExperimentIds,
    savedExperimentIds,
    observations,
    badges,
    attempts,
    toggleSaveExperiment,
    deleteObservation,
  } = useExperiments();

  const findList = (ids) =>
    ids
      .map((id) => publishedExperiments.find((exp) => exp.id === id))
      .filter(Boolean);

  const recentList = findList(recentExperimentIds);
  const savedList = findList(savedExperimentIds);
  const completedList = findList(completedExperimentIds);


  return (
    <div>
      <div className="exp-section-head">
        <div>
          <h1 className="exp-section-title" style={{ fontSize: '1.85rem' }}>
            My Experiments
          </h1>
          <p className="exp-section-sub">
            Track your persisted experiments, saved discoveries, and Mission Control badges.
          </p>
        </div>
        <button type="button" className="exp-primary-btn" onClick={onOpenDiscovery}>
          <FlaskConical size={16} aria-hidden="true" />
          <span>Find More Experiments</span>
        </button>
      </div>

      {/* Summary Stats */}
      <div className="exp-stats-row">
        <div className="exp-stat-card">
          <span className="exp-stat-num">{startedExperimentIds.length}</span>
          <span className="exp-stat-label">Experiments Started</span>
        </div>
        <div className="exp-stat-card">
          <span className="exp-stat-num">{completedExperimentIds.length}</span>
          <span className="exp-stat-label">Experiments Completed</span>
        </div>
        <div className="exp-stat-card">
          <span className="exp-stat-num">{savedExperimentIds.length}</span>
          <span className="exp-stat-label">Saved Experiments</span>
        </div>
        <div className="exp-stat-card">
          <span className="exp-stat-num">{observations.length}</span>
          <span className="exp-stat-label">Personal Observations</span>
        </div>
      </div>

      {/* Admin-managed badges */}
      <section className="exp-section" aria-label="My Badges">
        <h2 className="exp-section-title" style={{ marginBottom: '0.9rem' }}>
          <Award size={19} color="#facc15" style={{ verticalAlign: 'text-bottom', marginRight: 6 }} aria-hidden="true" />
          Mission Control Badges
        </h2>
        <div className="exp-categories-grid">
          {badges.map((badge) => {
            return (
              <article
                key={badge._id}
                className="exp-panel"
                style={{
                  borderColor: badge.earned ? 'rgba(250, 204, 21, 0.55)' : 'rgba(148, 163, 184, 0.2)',
                  opacity: badge.earned ? 1 : 0.72,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                  <Award size={22} color={badge.earned ? '#facc15' : '#64748b'} aria-hidden="true" />
                  <span className={`exp-pill ${badge.earned ? 'is-featured' : ''}`}>
                    {badge.earned ? 'Earned' : 'Locked'}
                  </span>
                </div>
                <h3 style={{ margin: '0.35rem 0', fontSize: '1.05rem', color: '#fff' }}>{badge.title}</h3>
                <p style={{ margin: 0, fontSize: '0.86rem', color: '#cbd5e1' }}>{badge.subtitle}</p>
              </article>
            );
          })}
          {badges.length === 0 && <p>No badges have been published yet.</p>}
        </div>
      </section>

      {/* Recently Performed */}
      <section className="exp-section" aria-label="Recently Performed Experiments">
        <h2 className="exp-section-title" style={{ marginBottom: '0.9rem' }}>
          Recently Performed Experiments
        </h2>
        {recentList.length === 0 ? (
          <div className="exp-panel">
            <p style={{ margin: 0, color: '#cbd5e1' }}>
              You haven’t opened an experiment yet. Start one from the Experiment Lab!
            </p>
          </div>
        ) : (
          <div className="exp-cards-grid">
            {recentList.map((exp) => (
              <ExperimentCard
                key={exp.id}
                experiment={exp}
                isSaved={savedExperimentIds.includes(exp.id)}
                isCompleted={completedExperimentIds.includes(exp.id)}
                onStart={onStartExperiment}
                onToggleSave={toggleSaveExperiment}
              />
            ))}
          </div>
        )}
      </section>

      {/* Saved & Completed */}
      <div className="exp-bottom-grid" style={{ marginBottom: '2rem' }}>
        <section className="exp-panel" aria-label="Saved Experiments">
          <h2 className="exp-panel-title">
            <Bookmark size={18} color="#facc15" aria-hidden="true" />
            <span>Saved Experiments ({savedList.length})</span>
          </h2>
          {savedList.length === 0 ? (
            <p style={{ color: '#94a3b8', margin: 0 }}>Bookmark any experiment card to save it here.</p>
          ) : (
            <div style={{ display: 'grid', gap: '0.65rem' }}>
              {savedList.map((exp) => (
                <div
                  key={exp.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '0.6rem',
                    padding: '0.7rem 0.9rem',
                    borderRadius: 14,
                    background: 'rgba(30, 41, 59, 0.72)',
                  }}
                >
                  <strong style={{ color: '#f8fafc', fontSize: '0.94rem' }}>{exp.title}</strong>
                  <button
                    type="button"
                    className="exp-speed-pill is-active"
                    onClick={() => onStartExperiment(exp)}
                  >
                    Open
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="exp-panel" aria-label="Completed Experiments">
          <h2 className="exp-panel-title">
            <CheckCircle2 size={18} color="#34d399" aria-hidden="true" />
            <span>Completed Experiments ({completedList.length})</span>
          </h2>
          {completedList.length === 0 ? (
            <p style={{ color: '#94a3b8', margin: 0 }}>
              Click &ldquo;Mark Complete&rdquo; inside an experiment workspace when you finish testing!
            </p>
          ) : (
            <div style={{ display: 'grid', gap: '0.65rem' }}>
              {completedList.map((exp) => (
                <div
                  key={exp.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '0.6rem',
                    padding: '0.7rem 0.9rem',
                    borderRadius: 14,
                    background: 'rgba(30, 41, 59, 0.72)',
                  }}
                >
                  <strong style={{ color: '#6ee7b7', fontSize: '0.94rem' }}>{exp.title}</strong>
                  <button
                    type="button"
                    className="exp-speed-pill"
                    onClick={() => onStartExperiment(exp)}
                  >
                    Revisit
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Personal Observations */}
      <section className="exp-panel" aria-label="All saved lab activity" style={{ marginBottom: '1rem' }}>
        <h2 className="exp-panel-title">All Saved Lab Activity</h2>
        {attempts.length === 0 ? (
          <p style={{ color: '#94a3b8', margin: 0 }}>Your saved lab configurations and experiment results will appear here.</p>
        ) : attempts.map((attempt) => (
          <div key={attempt._id} style={{ marginBottom: '0.75rem' }}>
            <strong>{attempt.activityTitle}</strong>{' '}
            <span className="exp-pill">{attempt.status}</span>
            <p style={{ margin: '0.2rem 0', color: '#94a3b8', fontSize: '0.86rem' }}>{attempt.labName} · {attempt.summary}</p>
            <small>{attempt.createdAt ? new Date(attempt.createdAt).toLocaleString() : ''}</small>
          </div>
        ))}
      </section>

      {/* Personal Observations */}
      <section className="exp-panel" aria-label="Personal Observations">
        <h2 className="exp-panel-title">
          <Lightbulb size={18} color="#fde047" aria-hidden="true" />
          <span>Personal Observations ({observations.length})</span>
        </h2>
        {observations.length === 0 ? (
          <p style={{ color: '#94a3b8', margin: 0 }}>
            No saved observations yet. Write your discoveries inside any experiment workspace!
          </p>
        ) : (
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            {observations.map((obs) => (
              <div key={obs.id} className="exp-obs-item" style={{ marginTop: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                  <strong style={{ color: '#67e8f9', fontSize: '0.9rem' }}>
                    {obs.experimentTitle}
                  </strong>
                  <button
                    type="button"
                    onClick={() => deleteObservation(obs.id)}
                    aria-label="Delete observation"
                    style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
                  >
                    <Trash2 size={14} aria-hidden="true" />
                  </button>
                </div>
                <p style={{ margin: '0.35rem 0', color: '#f8fafc' }}>{obs.note}</p>
                {obs.whatHappened && (
                  <p style={{ margin: 0, fontSize: '0.8rem', color: '#94a3b8' }}>
                    Result: {obs.whatHappened} ({obs.createdAt})
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

