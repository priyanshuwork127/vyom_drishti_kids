import { ArrowRight, BookOpen } from 'lucide-react';
import SpaceCoverIllustration from './SpaceCoverIllustration';

export default function LearningCategoryCard({
  moduleItem,
  completedCount = 0,
  onSelectModule,
}) {
  const totalLessons = moduleItem.lessons.length;

  return (
    <article className="learn-card">
      <div>
        <div className="learn-cover-wrap">
          <SpaceCoverIllustration
            imageUrl={moduleItem.coverImage}
            theme={moduleItem.coverTheme || 'amber'}
            alt={moduleItem.title}
          />
        </div>

        <div className="learn-meta-row">
          <span className="learn-cat-pill">{moduleItem.category}</span>
          <span className="learn-date-text">{moduleItem.difficultyLevel}</span>
        </div>

        <h3 className="learn-card-title">{moduleItem.title}</h3>
        <p className="learn-card-desc">{moduleItem.description}</p>
      </div>

      <div className="learn-card-actions">
        <span className="learn-date-text" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          <BookOpen size={14} aria-hidden="true" />
          {completedCount}/{totalLessons} lessons • {moduleItem.estimatedDuration}
        </span>

        <button
          type="button"
          className="learn-btn-primary"
          onClick={() => onSelectModule(moduleItem)}
        >
          <span>Open</span>
          <ArrowRight size={15} aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}

