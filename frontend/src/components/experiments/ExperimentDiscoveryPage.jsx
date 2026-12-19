import { useMemo, useState } from 'react';
import { Search, Star } from 'lucide-react';
import { EXPERIMENT_CATEGORIES, EXPERIMENT_DIFFICULTIES } from '../../data/experimentsDemoData';
import { useExperiments } from '../../context/ExperimentContext';
import ExperimentCard from './ExperimentCard';

export default function ExperimentDiscoveryPage({
  initialCategory = 'all',
  onStartExperiment,
}) {
  const {
    publishedExperiments,
    savedExperimentIds,
    completedExperimentIds,
    toggleSaveExperiment,
  } = useExperiments();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedDifficulty, setSelectedDifficulty] = useState('all');
  const [featuredOnly, setFeaturedOnly] = useState(false);

  const filteredExperiments = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return publishedExperiments.filter((exp) => {
      if (selectedCategory !== 'all' && exp.categoryId !== selectedCategory) return false;
      if (selectedDifficulty !== 'all' && exp.difficulty !== selectedDifficulty) return false;
      if (featuredOnly && !exp.featured) return false;
      if (!q) return true;
      return (
        exp.title.toLowerCase().includes(q) ||
        exp.shortDescription.toLowerCase().includes(q) ||
        exp.objective.toLowerCase().includes(q)
      );
    });
  }, [publishedExperiments, searchTerm, selectedCategory, selectedDifficulty, featuredOnly]);

  return (
    <div>
      <div className="exp-section-head">
        <div>
          <h1 className="exp-section-title" style={{ fontSize: '1.85rem' }}>
            Explore All Space Experiments
          </h1>
          <p className="exp-section-sub">
            Search by topic, filter by lab category or difficulty, and start experimenting!
          </p>
        </div>
      </div>

      <div className="exp-filters-bar">
        <div className="exp-search-wrap">
          <Search size={17} color="#94a3b8" aria-hidden="true" />
          <label htmlFor="exp-discovery-search" className="sr-only">
            Search experiments
          </label>
          <input
            id="exp-discovery-search"
            type="search"
            className="exp-search-input"
            placeholder="Search gravity, orbits, rockets, satellites..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <select
          aria-label="Filter by category"
          className="exp-select"
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
        >
          <option value="all">All Categories</option>
          {EXPERIMENT_CATEGORIES.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.title}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by difficulty"
          className="exp-select"
          value={selectedDifficulty}
          onChange={(e) => setSelectedDifficulty(e.target.value)}
        >
          <option value="all">All Levels</option>
          {EXPERIMENT_DIFFICULTIES.map((diff) => (
            <option key={diff} value={diff}>
              {diff}
            </option>
          ))}
        </select>

        <button
          type="button"
          className={`exp-speed-pill ${featuredOnly ? 'is-active' : ''}`}
          onClick={() => setFeaturedOnly((f) => !f)}
        >
          <Star size={13} style={{ verticalAlign: 'text-bottom', marginRight: 4 }} aria-hidden="true" />
          <span>Featured Only</span>
        </button>
      </div>

      {filteredExperiments.length === 0 ? (
        <div className="exp-panel" style={{ textAlign: 'center', padding: '2rem' }}>
          <p style={{ color: '#cbd5e1', margin: '0 0 0.85rem' }}>
            No published experiments match those filters yet.
          </p>
          <button
            type="button"
            className="exp-secondary-btn"
            onClick={() => {
              setSearchTerm('');
              setSelectedCategory('all');
              setSelectedDifficulty('all');
              setFeaturedOnly(false);
            }}
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="exp-cards-grid">
          {filteredExperiments.map((exp) => (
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
    </div>
  );
}

