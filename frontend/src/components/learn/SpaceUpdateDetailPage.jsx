import { ArrowLeft, Bookmark, Sparkles } from 'lucide-react';
import SpaceCoverIllustration from './SpaceCoverIllustration';
import SpaceUpdateCard from './SpaceUpdateCard';

export default function SpaceUpdateDetailPage({
  article,
  allPublishedUpdates,
  isSaved,
  onToggleSave,
  onBack,
  onSelectArticle,
}) {
  if (!article) return null;

  const related = allPublishedUpdates.filter(
    (u) =>
      u.id !== article.id &&
      (article.relatedIds?.includes(u.id) || u.category === article.category)
  ).slice(0, 3);

  return (
    <div className="learn-section">
      <div className="learn-topbar">
        <button type="button" className="learn-btn-secondary" onClick={onBack}>
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Back to Space Updates</span>
        </button>

        {onToggleSave && (
          <button
            type="button"
            className="learn-btn-secondary"
            onClick={() => onToggleSave(article.id)}
            aria-pressed={isSaved}
          >
            <Bookmark
              size={15}
              fill={isSaved ? '#fde047' : 'none'}
              color={isSaved ? '#fde047' : '#e0f2fe'}
              aria-hidden="true"
            />
            <span>{isSaved ? 'Saved Article' : 'Save Article'}</span>
          </button>
        )}
      </div>

      <article className="learn-detail-card">
        <div className="learn-detail-hero-img">
          <SpaceCoverIllustration
            imageUrl={article.coverImage}
            theme={article.coverTheme || 'cyan'}
            alt={article.title}
            height="240px"
          />
        </div>

        <div className="learn-meta-row">
          <span className="learn-cat-pill">{article.category}</span>
          <span className="learn-date-text">
            Published {article.publicationDate} • By {article.author}
          </span>
        </div>

        <h1 className="learn-hero-title" style={{ fontSize: 'clamp(1.75rem, 3vw, 2.4rem)' }}>
          {article.title}
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', marginBottom: '1.25rem' }}>
          {article.shortDescription}
        </p>

        {(article.blocks || []).map((block, idx) => (
          <section key={idx} style={{ marginBottom: '1.2rem' }}>
            {block.heading && (
              <h2 style={{ fontSize: '1.3rem', color: '#fde047', marginBottom: '0.45rem' }}>
                {block.heading}
              </h2>
            )}
            {(block.paragraphs || []).map((p, pIdx) => (
              <p
                key={pIdx}
                style={{
                  color: 'var(--text-secondary)',
                  lineHeight: 1.65,
                  marginBottom: '0.75rem',
                }}
              >
                {p}
              </p>
            ))}
          </section>
        ))}

        {article.importantFacts?.length > 0 && (
          <div className="learn-fact-box">
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#fde047', marginBottom: '0.5rem' }}>
              <Sparkles size={17} aria-hidden="true" />
              <span>Important Space Facts</span>
            </h3>
            <ul style={{ margin: 0, paddingLeft: '1.25rem', color: '#fef9c3', lineHeight: 1.6 }}>
              {article.importantFacts.map((fact) => (
                <li key={fact}>{fact}</li>
              ))}
            </ul>
          </div>
        )}
      </article>

      {related.length > 0 && (
        <section className="learn-section" style={{ marginTop: '2rem' }}>
          <h2 className="learn-section-title" style={{ marginBottom: '1rem' }}>
            Related Space Articles
          </h2>
          <div className="learn-grid-3">
            {related.map((item) => (
              <SpaceUpdateCard
                key={item.id}
                update={item}
                onReadMore={onSelectArticle}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

