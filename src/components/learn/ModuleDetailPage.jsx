import { ArrowLeft, BookOpen, CheckCircle2, Play, Sparkles } from 'lucide-react';
import SpaceCoverIllustration from './SpaceCoverIllustration';

export default function ModuleDetailPage({
  moduleItem,
  completedLessonIds,
  onBack,
  onStartLesson,
}) {
  if (!moduleItem) return null;

  const firstLesson = moduleItem.lessons[0];

  return (
    <div className="learn-section">
      <div className="learn-topbar">
        <button type="button" className="learn-btn-secondary" onClick={onBack}>
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Back to Learning Modules</span>
        </button>
      </div>

      <div className="learn-detail-card">
        <div className="learn-detail-hero-img">
          <SpaceCoverIllustration
            imageUrl={moduleItem.coverImage}
            theme={moduleItem.coverTheme || 'amber'}
            alt={moduleItem.title}
            height="220px"
          />
        </div>

        <div className="learn-meta-row">
          <span className="learn-cat-pill">{moduleItem.category}</span>
          <span className="learn-date-text">
            {moduleItem.difficultyLevel} • {moduleItem.lessons.length} lessons •{' '}
            {moduleItem.estimatedDuration}
          </span>
        </div>

        <h1 className="learn-hero-title" style={{ fontSize: 'clamp(1.75rem, 3vw, 2.35rem)' }}>
          {moduleItem.title}
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', marginBottom: '1.25rem' }}>
          {moduleItem.description}
        </p>

        {moduleItem.learningObjectives?.length > 0 && (
          <div className="learn-fact-box">
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: '#fde047', fontSize: '1.1rem', marginBottom: '0.45rem' }}>
              <Sparkles size={17} aria-hidden="true" />
              <span>What You Will Learn</span>
            </h2>
            <ul style={{ margin: 0, paddingLeft: '1.25rem', color: '#fef9c3', lineHeight: 1.6 }}>
              {moduleItem.learningObjectives.map((obj) => (
                <li key={obj}>{obj}</li>
              ))}
            </ul>
          </div>
        )}

        {firstLesson && (
          <button
            type="button"
            className="learn-btn-primary"
            style={{ padding: '0.78rem 1.45rem', fontSize: '1rem' }}
            onClick={() => onStartLesson(firstLesson)}
          >
            <Play size={16} aria-hidden="true" />
            <span>Start Learning</span>
          </button>
        )}

        <div className="learn-lesson-list">
          <h2 className="learn-section-title" style={{ fontSize: '1.25rem', marginTop: '0.75rem' }}>
            Lessons in This Module
          </h2>
          {moduleItem.lessons.map((lesson, idx) => {
            const isDone = completedLessonIds.includes(lesson.id);
            return (
              <div key={lesson.id} className="learn-lesson-row">
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    {isDone ? (
                      <CheckCircle2 size={18} color="#4ade80" aria-hidden="true" />
                    ) : (
                      <BookOpen size={18} color="#22d3ee" aria-hidden="true" />
                    )}
                    <strong style={{ color: '#ffffff', fontSize: '1.02rem' }}>
                      Lesson {idx + 1}: {lesson.title}
                    </strong>
                  </div>
                  <span className="learn-date-text" style={{ marginLeft: '1.65rem' }}>
                    {lesson.durationMinutes} mins {isDone ? '• Completed' : ''}
                  </span>
                </div>

                <button
                  type="button"
                  className="learn-btn-secondary"
                  onClick={() => onStartLesson(lesson)}
                >
                  <span>{isDone ? 'Review Lesson' : 'Open Lesson'}</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

