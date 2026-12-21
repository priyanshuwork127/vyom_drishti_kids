import { useState } from 'react';
import { Info } from 'lucide-react';
import { DEMO_CONTENT_NOTICE, SPACE_UPDATE_CATEGORIES } from '../../data/learnDemoData';
import SpaceUpdateCard from './SpaceUpdateCard';

export default function SpaceUpdatesPage({
  updates,
  savedArticleIds,
  isDemo = false,
  onToggleSave,
  onSelectArticle,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  const filtered = updates.filter((u) => {
    const matchesCat = activeCategory === 'All' || u.category === activeCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      u.title.toLowerCase().includes(q) ||
      u.shortDescription.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  return (
    <div className="learn-section">
      {isDemo && (
        <div className="learn-demo-banner">
          <Info size={14} aria-hidden="true" />
          <span>{DEMO_CONTENT_NOTICE}</span>
        </div>
      )}

      <div className="learn-section-head">
        <div>
          <h1 className="learn-section-title">Latest Space Updates</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.96rem' }}>
            Discover new planets, telescope observations, and space missions!
          </p>
        </div>
      </div>

      <div className="learn-filter-bar">
        <input
          type="search"
          className="learn-search-input"
          placeholder="Search space discoveries..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          aria-label="Search space updates"
        />

        <div className="learn-pills-row" role="group" aria-label="Filter by category">
          {SPACE_UPDATE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`learn-filter-pill ${activeCategory === cat ? 'is-active' : ''}`}
              onClick={() => setActiveCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="learn-card">
          <p style={{ color: 'var(--text-secondary)' }}>
            No published space updates match your search yet.
          </p>
        </div>
      ) : (
        <div className="learn-grid-3">
          {filtered.map((update) => (
            <SpaceUpdateCard
              key={update.id}
              update={update}
              isSaved={savedArticleIds.includes(update.id)}
              onToggleSave={onToggleSave}
              onReadMore={onSelectArticle}
            />
          ))}
        </div>
      )}
    </div>
  );
}

