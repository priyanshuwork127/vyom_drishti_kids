import { Bookmark, CheckCircle2, Info, Play, Sparkles } from 'lucide-react';
import SpaceUpdateCard from './SpaceUpdateCard';
import LearningCategoryCard from './LearningCategoryCard';

export default function MyLearningPage({
  modules,
  updates,
  completedLessonIds,
  savedArticleIds,
  lastLessonRef,
  onToggleSaveArticle,
  onOpenLesson,
  onOpenModule,
  onOpenArticle,
}) {
  const allLessons = modules.flatMap((m) =>
    m.lessons.map((l) => ({ ...l, moduleItem: m }))
  );
  const completedLessons = allLessons.filter((l) =>
    completedLessonIds.includes(l.id)
  );
  const savedArticles = updates.filter((u) => savedArticleIds.includes(u.id));

  const continueModule =
    modules.find((m) => m.id === lastLessonRef?.moduleId) || modules[0];
  const continueLesson =
    continueModule?.lessons.find((l) => l.id === lastLessonRef?.lessonId) ||
    continueModule?.lessons[0];

  const totalLessonsCount = allLessons.length;
  const progressPct =
    totalLessonsCount > 0
      ? Math.round((completedLessons.length / totalLessonsCount) * 100)
      : 0;

  const recommendedModules = modules.slice(0, 2);

  return (
    <div className="learn-section">
      <div className="learn-demo-banner">
        <Info size={14} aria-hidden="true" />
        <span>
          Frontend Demo Progress: Changes update live in this session and will sync with MongoDB in the backend phase.
        </span>
      </div>

      <div className="learn-grid-2" style={{ marginBottom: '2rem' }}>
        <article className="learn-card">
          <div>
            <span className="learn-cat-pill">Learning Progress</span>
            <h2 className="learn-card-title" style={{ marginTop: '0.6rem' }}>
              {completedLessons.length} of {totalLessonsCount} Lessons Completed ({progressPct}%)
            </h2>
            <div
              style={{
                width: '100%',
                height: 12,
                borderRadius: 999,
                background: 'rgba(8,12,38,0.85)',
                overflow: 'hidden',
                margin: '0.75rem 0',
              }}
            >
              <div
                style={{
                  width: `${progressPct}%`,
                  height: '100%',
                  background: 'linear-gradient(90deg, #22d3ee, #fde047)',
                }}
              />
            </div>
          </div>
          {continueModule && continueLesson && (
            <button
              type="button"
              className="learn-btn-primary"
              onClick={() => onOpenLesson(continueModule, continueLesson)}
            >
              <Play size={15} aria-hidden="true" />
              <span>Continue: {continueLesson.title}</span>
            </button>
          )}
        </article>

        <article className="learn-card">
          <h2 className="learn-card-title">Completed Lessons ({completedLessons.length})</h2>
          {completedLessons.length === 0 ? (
            <p className="learn-card-desc">Open a module and complete your first lesson!</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {completedLessons.map((item) => (
                <div
                  key={item.id}
                  style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: '#a7f3d0', fontSize: '0.9rem', fontWeight: 700 }}
                >
                  <CheckCircle2 size={16} aria-hidden="true" />
                  <span>
                    {item.title} ({item.moduleItem.title})
                  </span>
                </div>
              ))}
            </div>
          )}
        </article>
      </div>

      <section className="learn-section">
        <h2 className="learn-section-title" style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          <Bookmark size={20} color="#fde047" aria-hidden="true" />
          <span>Saved Articles ({savedArticles.length})</span>
        </h2>
        {savedArticles.length === 0 ? (
          <div className="learn-card">
            <p style={{ color: 'var(--text-secondary)' }}>
              No saved articles yet. Click &ldquo;Save&rdquo; on any Space Update!
            </p>
          </div>
        ) : (
          <div className="learn-grid-3">
            {savedArticles.map((art) => (
              <SpaceUpdateCard
                key={art.id}
                update={art}
                isSaved
                onToggleSave={onToggleSaveArticle}
                onReadMore={onOpenArticle}
              />
            ))}
          </div>
        )}
      </section>

      <section className="learn-section">
        <h2 className="learn-section-title" style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          <Sparkles size={20} color="#22d3ee" aria-hidden="true" />
          <span>Recommended Modules</span>
        </h2>
        <div className="learn-grid-2">
          {recommendedModules.map((mod) => (
            <LearningCategoryCard
              key={mod.id}
              moduleItem={mod}
              completedCount={
                mod.lessons.filter((l) => completedLessonIds.includes(l.id)).length
              }
              onSelectModule={onOpenModule}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

