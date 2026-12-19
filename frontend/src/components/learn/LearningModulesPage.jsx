import { useState } from 'react';
import { LEARNING_CATEGORIES } from '../../data/learnDemoData';
import LearningCategoryCard from './LearningCategoryCard';

export default function LearningModulesPage({
  modules,
  completedLessonIds,
  initialCategory = 'All',
  onSelectModule,
}) {
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState('');

  const categoryTabs = ['All', ...LEARNING_CATEGORIES.map((c) => c.id)];

  const filtered = modules.filter((m) => {
    const matchCat = selectedCategory === 'All' || m.category === selectedCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchSearch =
      !q ||
      m.title.toLowerCase().includes(q) ||
      m.description.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  return (
    <div className="learn-section">
      <div className="learn-section-head">
        <div>
          <h1 className="learn-section-title">Explore Learning Modules</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.96rem' }}>
            Step-by-step lessons across Planet School, Satellite School, Rocket School, and Universe Explorer!
          </p>
        </div>
      </div>

      <div className="learn-filter-bar">
        <input
          type="search"
          className="learn-search-input"
          placeholder="Search learning modules..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          aria-label="Search learning modules"
        />

        <div className="learn-pills-row" role="group" aria-label="Filter modules by school">
          {categoryTabs.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`learn-filter-pill ${selectedCategory === cat ? 'is-active' : ''}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="learn-grid-2">
        {filtered.map((mod) => {
          const doneCount = mod.lessons.filter((l) =>
            completedLessonIds.includes(l.id)
          ).length;
          return (
            <LearningCategoryCard
              key={mod.id}
              moduleItem={mod}
              completedCount={doneCount}
              onSelectModule={onSelectModule}
            />
          );
        })}
      </div>
    </div>
  );
}

