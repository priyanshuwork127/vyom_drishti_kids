import { ArrowLeft, ArrowRight, CheckCircle2, Sparkles, Video } from 'lucide-react';
import SpaceCoverIllustration from './SpaceCoverIllustration';

export default function LessonViewer({
  moduleItem,
  lesson,
  isCompleted,
  onMarkComplete,
  onBackToModule,
  onSelectLesson,
  isPreview = false,
}) {
  if (!moduleItem || !lesson) return null;

  const lessons = moduleItem.lessons || [];
  const currentIndex = lessons.findIndex((l) => l.id === lesson.id);
  const prevLesson = currentIndex > 0 ? lessons[currentIndex - 1] : null;
  const nextLesson =
    currentIndex >= 0 && currentIndex < lessons.length - 1
      ? lessons[currentIndex + 1]
      : null;

  return (
    <div className="learn-section">
      {!isPreview && (
        <div className="learn-topbar">
          <button type="button" className="learn-btn-secondary" onClick={onBackToModule}>
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Back to Module</span>
          </button>
          <span className="learn-cat-pill">
            {moduleItem.title} • Lesson {currentIndex + 1} of {lessons.length}
          </span>
        </div>
      )}

      <article className="learn-detail-card">
        <div className="learn-meta-row">
          <span className="learn-cat-pill">{moduleItem.category}</span>
          <span className="learn-date-text">{lesson.durationMinutes} min read</span>
        </div>

        <h1 className="learn-hero-title" style={{ fontSize: 'clamp(1.65rem, 3vw, 2.25rem)' }}>
          {lesson.title}
        </h1>
        <p style={{ color: '#e0f2fe', fontSize: '1.06rem', lineHeight: 1.6, marginBottom: '1.2rem' }}>
          {lesson.introduction}
        </p>

        {lesson.imageUrl && (
          <div className="learn-detail-hero-img">
            <SpaceCoverIllustration
              imageUrl={lesson.imageUrl}
              theme={moduleItem.coverTheme || 'cyan'}
              alt={lesson.title}
              height="240px"
            />
          </div>
        )}

        {(lesson.sections || []).map((sec, idx) => (
          <section key={idx} style={{ marginBottom: '1.2rem' }}>
            {sec.heading && (
              <h2 style={{ fontSize: '1.28rem', color: '#fde047', marginBottom: '0.45rem' }}>
                {sec.heading}
              </h2>
            )}
            {(sec.paragraphs || []).map((p, pIdx) => (
              <p
                key={pIdx}
                style={{ color: 'var(--text-secondary)', lineHeight: 1.65, marginBottom: '0.7rem' }}
              >
                {p}
              </p>
            ))}
          </section>
        ))}

        {lesson.videoUrl && (
          <div className="learn-fact-box" style={{ borderColor: 'rgba(103,232,249,0.45)' }}>
            <strong style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: '#a5f3fc' }}>
              <Video size={17} aria-hidden="true" />
              <span>Video Resource:</span>
            </strong>
            <a
              href={lesson.videoUrl}
              target="_blank"
              rel="noreferrer"
              style={{ color: '#fde047', textDecoration: 'underline', fontWeight: 700 }}
            >
              Watch Lesson Video
            </a>
          </div>
        )}

        {lesson.importantFacts?.length > 0 && (
          <div className="learn-fact-box">
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#fde047', marginBottom: '0.45rem' }}>
              <Sparkles size={17} aria-hidden="true" />
              <span>Important Space Facts</span>
            </h3>
            <ul style={{ margin: 0, paddingLeft: '1.25rem', color: '#fef9c3', lineHeight: 1.6 }}>
              {lesson.importantFacts.map((fact) => (
                <li key={fact}>{fact}</li>
              ))}
            </ul>
          </div>
        )}

        {lesson.scientificTerms?.length > 0 && (
          <div>
            <h3 style={{ color: '#ffffff', marginBottom: '0.5rem' }}>Scientific Words to Know</h3>
            <div className="learn-terms-grid">
              {lesson.scientificTerms.map((item) => (
                <div key={item.term} className="learn-term-card">
                  <strong style={{ color: '#22d3ee' }}>{item.term}</strong>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginTop: '0.25rem' }}>
                    {item.meaning}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {!isPreview && (
          <div
            style={{
              marginTop: '1.5rem',
              paddingTop: '1.15rem',
              borderTop: '1px solid rgba(148,179,255,0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.75rem',
              flexWrap: 'wrap',
            }}
          >
            <button
              type="button"
              className="learn-btn-secondary"
              disabled={!prevLesson}
              onClick={() => prevLesson && onSelectLesson(prevLesson)}
            >
              <ArrowLeft size={15} aria-hidden="true" />
              <span>Previous Lesson</span>
            </button>

            <button
              type="button"
              className="learn-btn-primary"
              onClick={() => onMarkComplete(lesson.id)}
            >
              <CheckCircle2 size={16} aria-hidden="true" />
              <span>{isCompleted ? 'Lesson Completed!' : 'Mark Lesson Complete'}</span>
            </button>

            <button
              type="button"
              className="learn-btn-secondary"
              disabled={!nextLesson}
              onClick={() => nextLesson && onSelectLesson(nextLesson)}
            >
              <span>Next Lesson</span>
              <ArrowRight size={15} aria-hidden="true" />
            </button>
          </div>
        )}
      </article>
    </div>
  );
}

