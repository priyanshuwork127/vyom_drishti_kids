import { ArrowRight, BookOpen, Compass, Play, Sparkles } from 'lucide-react';
import { LEARNING_CATEGORIES } from '../../data/learnDemoData';
import SpaceCoverIllustration from './SpaceCoverIllustration';
import SpaceUpdateCard from './SpaceUpdateCard';
import LearningCategoryCard from './LearningCategoryCard';

export default function LearnHomePage({
  updates,
  modules,
  completedLessonIds,
  savedArticleIds,
  lastLessonRef,
  onToggleSaveArticle,
  onGoToUpdates,
  onGoToModules,
  onOpenArticle,
  onOpenModule,
  onOpenLesson,
}) {
  const latestUpdates = updates.slice(0, 3);
  const popularLessons = modules
    .flatMap((m) => m.lessons.map((l) => ({ ...l, moduleItem: m })))
    .slice(0, 3);

  const continueModule =
    modules.find((m) => m.id === lastLessonRef?.moduleId) || modules[0];
  const continueLesson =
    continueModule?.lessons.find((l) => l.id === lastLessonRef?.lessonId) ||
    continueModule?.lessons[0];

  const recommended = modules.slice(0, 2);

  return (
    <div>
      {/* Hero Section */}
      <section className="learn-hero-card" aria-labelledby="space-academy-heading">
        <div>
          <span className="learn-cat-pill" style={{ marginBottom: '0.85rem' }}>
            <Sparkles size={14} aria-hidden="true" />
            <span>Vyom Drishti Space Academy</span>
          </span>
          <h1 id="space-academy-heading" className="learn-hero-title">
            Welcome to Space Academy
          </h1>
          <p className="learn-hero-desc">
            Discover new things about space, explore amazing discoveries and become a space expert!
          </p>
          <div className="learn-hero-actions">
            <button
              type="button"
              className="learn-btn-primary"
              style={{ padding: '0.82rem 1.5rem', fontSize: '1rem' }}
              onClick={() => onGoToModules('All')}
            >
              <Compass size={18} aria-hidden="true" />
              <span>Explore Learning</span>
            </button>
            <button
              type="button"
              className="learn-btn-secondary"
              style={{ padding: '0.82rem 1.4rem', fontSize: '0.96rem' }}
              onClick={onGoToUpdates}
            >
              <BookOpen size={17} aria-hidden="true" />
              <span>Latest Space Updates</span>
            </button>
          </div>
        </div>

        <div style={{ borderRadius: '24px', overflow: 'hidden', border: '1px solid rgba(103,232,249,0.28)' }}>
          <SpaceCoverIllustration theme="purple" height="230px" />
        </div>
      </section>

      {/* 1. Latest Space Updates */}
      <section className="learn-section">
        <div className="learn-section-head">
          <h2 className="learn-section-title">Latest Space Updates</h2>
          <button type="button" className="learn-btn-secondary" onClick={onGoToUpdates}>
            <span>View All Updates</span>
            <ArrowRight size={15} aria-hidden="true" />
          </button>
        </div>
        <div className="learn-grid-3">
          {latestUpdates.map((upd) => (
            <SpaceUpdateCard
              key={upd.id}
              update={upd}
              isSaved={savedArticleIds.includes(upd.id)}
              onToggleSave={onToggleSaveArticle}
              onReadMore={onOpenArticle}
            />
          ))}
        </div>
      </section>

      {/* 2. Explore Learning Modules */}
      <section className="learn-section">
        <div className="learn-section-head">
          <h2 className="learn-section-title">Explore Learning Modules</h2>
          <button
            type="button"
            className="learn-btn-secondary"
            onClick={() => onGoToModules('All')}
          >
            <span>All Modules</span>
            <ArrowRight size={15} aria-hidden="true" />
          </button>
        </div>
        <div className="learn-grid-2">
          {LEARNING_CATEGORIES.map((cat) => (
            <article key={cat.id} className="learn-card">
              <div>
                <span className="learn-cat-pill">{cat.title}</span>
                <h3 className="learn-card-title" style={{ marginTop: '0.55rem' }}>
                  {cat.title}
                </h3>
                <p className="learn-card-desc">{cat.description}</p>
              </div>
              <button
                type="button"
                className="learn-btn-primary"
                onClick={() => onGoToModules(cat.id)}
              >
                <span>Explore {cat.title}</span>
                <ArrowRight size={15} aria-hidden="true" />
              </button>
            </article>
          ))}
        </div>
      </section>

      {/* 3. Popular Lessons */}
      <section className="learn-section">
        <h2 className="learn-section-title" style={{ marginBottom: '1rem' }}>
          Popular Lessons
        </h2>
        <div className="learn-grid-3">
          {popularLessons.map((lesson) => (
            <article key={lesson.id} className="learn-card">
              <div>
                <span className="learn-cat-pill">{lesson.moduleItem.category}</span>
                <h3 className="learn-card-title" style={{ marginTop: '0.55rem' }}>
                  {lesson.title}
                </h3>
                <p className="learn-card-desc">{lesson.introduction}</p>
              </div>
              <button
                type="button"
                className="learn-btn-secondary"
                onClick={() => onOpenLesson(lesson.moduleItem, lesson)}
              >
                <Play size={14} aria-hidden="true" />
                <span>Start ({lesson.durationMinutes} min)</span>
              </button>
            </article>
          ))}
        </div>
      </section>

      {/* 4. Continue Learning & 5. Recommended for You */}
      <div className="learn-grid-2">
        <section className="learn-card">
          <div>
            <span className="learn-cat-pill">Continue Learning</span>
            <h2 className="learn-card-title" style={{ marginTop: '0.55rem' }}>
              {continueLesson ? continueLesson.title : 'Pick Your First Lesson'}
            </h2>
            <p className="learn-card-desc">
              {continueModule
                ? `From ${continueModule.title} (${continueModule.category})`
                : 'Start exploring Space Academy modules!'}
            </p>
          </div>
          {continueModule && continueLesson && (
            <button
              type="button"
              className="learn-btn-primary"
              onClick={() => onOpenLesson(continueModule, continueLesson)}
            >
              <Play size={15} aria-hidden="true" />
              <span>Continue Lesson</span>
            </button>
          )}
        </section>

        <section className="learn-section" style={{ marginBottom: 0 }}>
          <h2 className="learn-section-title" style={{ marginBottom: '0.75rem' }}>
            Recommended for You
          </h2>
          {recommended[0] && (
            <LearningCategoryCard
              moduleItem={recommended[0]}
              completedCount={
                recommended[0].lessons.filter((l) =>
                  completedLessonIds.includes(l.id)
                ).length
              }
              onSelectModule={onOpenModule}
            />
          )}
        </section>
      </div>
    </div>
  );
}

