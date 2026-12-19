import { ArrowRight, Bookmark } from 'lucide-react';
import SpaceCoverIllustration from './SpaceCoverIllustration';

export default function SpaceUpdateCard({
  update,
  isSaved = false,
  onToggleSave,
  onReadMore,
}) {
  return (
    <article className="learn-card">
      <div>
        <div className="learn-cover-wrap">
          <SpaceCoverIllustration
            imageUrl={update.coverImage}
            theme={update.coverTheme || 'cyan'}
            alt={update.title}
          />
        </div>

        <div className="learn-meta-row">
          <span className="learn-cat-pill">{update.category}</span>
          <span className="learn-date-text">{update.publicationDate}</span>
        </div>

        <h3 className="learn-card-title">{update.title}</h3>
        <p className="learn-card-desc">{update.shortDescription}</p>
      </div>

      <div className="learn-card-actions">
        <button
          type="button"
          className="learn-btn-primary"
          onClick={() => onReadMore(update)}
        >
          <span>Read More</span>
          <ArrowRight size={15} aria-hidden="true" />
        </button>

        {onToggleSave && (
          <button
            type="button"
            className="learn-btn-secondary"
            onClick={() => onToggleSave(update.id)}
            aria-pressed={isSaved}
            aria-label={isSaved ? `Remove ${update.title} from saved` : `Save ${update.title}`}
          >
            <Bookmark
              size={15}
              fill={isSaved ? '#fde047' : 'none'}
              color={isSaved ? '#fde047' : '#e0f2fe'}
              aria-hidden="true"
            />
            <span>{isSaved ? 'Saved' : 'Save'}</span>
          </button>
        )}
      </div>
    </article>
  );
}

