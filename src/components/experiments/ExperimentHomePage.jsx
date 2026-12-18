import { ArrowRight, FlaskConical, Sparkles } from 'lucide-react';
import { EXPERIMENT_CATEGORIES } from '../../data/experimentsDemoData';
import { useExperiments } from '../../context/ExperimentContext';
import ExperimentCategoryCard from './ExperimentCategoryCard';
import ExperimentCard from './ExperimentCard';

export default function ExperimentHomePage({
  onExploreCategory,
  onOpenDiscovery,
  onOpenMyExperiments,
  onStartExperiment,
}) {
  const {
    publishedExperiments,
    savedExperimentIds,
    completedExperimentIds,
    toggleSaveExperiment,
  } = useExperiments();

  const featuredExperiments = publishedExperiments.filter((exp) => exp.featured).slice(0, 3);
  const recentExperiments = [...publishedExperiments]
    .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
    .slice(0, 3);
  const popularExperiments = [...publishedExperiments]
    .sort((a, b) => (b.popularScore || 0) - (a.popularScore || 0))
    .slice(0, 3);

  return (
    <div>
      {/* Hero Section */}
      <section className="exp-hero" aria-label="Experiment Lab Hero">
        <div>
          <span className="exp-hero-badge">
            <Sparkles size={14} aria-hidden="true" />
            <span>Vyom Drishti • Interactive Space Lab</span>
          </span>
          <h1 className="exp-hero-title">Welcome to Your Experiment Lab!</h1>
          <p className="exp-hero-desc">
            Change things, test your ideas and discover how space works!
          </p>
          <div className="exp-hero-actions">
            <button
              type="button"
              className="exp-primary-btn"
              onClick={() => {
                if (featuredExperiments[0]) {
                  onStartExperiment(featuredExperiments[0]);
                } else {
                  onOpenDiscovery();
                }
              }}
            >
              <FlaskConical size={18} aria-hidden="true" />
              <span>Start Experiment</span>
            </button>
            <button
              type="button"
              className="exp-secondary-btn"
              onClick={onOpenMyExperiments}
            >
              <span>My Experiments</span>
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="exp-hero-art">
          <svg
            viewBox="0 0 280 220"
            style={{ width: '100%', maxWidth: 270, height: 'auto' }}
            role="img"
            aria-label="Space experiment flask with orbiting planet and rocket"
          >
            <defs>
              <radialGradient id="expHeroGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="140" cy="110" r="95" fill="url(#expHeroGlow)" />
            <circle cx="44" cy="40" r="3" fill="#fde047" />
            <circle cx="236" cy="52" r="2.5" fill="#a5f3fc" />
            <circle cx="228" cy="176" r="3" fill="#c084fc" />
            <ellipse
              cx="140"
              cy="115"
              rx="88"
              ry="34"
              transform="rotate(-18 140 115)"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="2.5"
              strokeDasharray="6 6"
            />
            <path
              d="M124 44 L156 44 L156 76 L186 144 C190 154 183 166 172 166 L108 166 C97 166 90 154 94 144 L124 76 Z"
              fill="rgba(15, 23, 42, 0.85)"
              stroke="#67e8f9"
              strokeWidth="3.5"
            />
            <path
              d="M104 132 L176 132 L183 147 C186 155 180 162 171 162 L109 162 C100 162 94 155 97 147 Z"
              fill="#22d3ee"
              opacity="0.82"
            />
            <circle cx="128" cy="146" r="5" fill="#fde047" />
            <circle cx="148" cy="138" r="4" fill="#c084fc" />
            <circle cx="158" cy="150" r="3.5" fill="#ffffff" />
            <circle cx="212" cy="84" r="16" fill="#fbbf24" />
            <ellipse
              cx="212"
              cy="84"
              rx="26"
              ry="7"
              transform="rotate(-18 212 84)"
              fill="none"
              stroke="#fde68a"
              strokeWidth="2.5"
            />
          </svg>
        </div>
      </section>

      {/* Explore Experiment Categories */}
      <section className="exp-section" aria-label="Explore Experiment Categories">
        <div className="exp-section-head">
          <div>
            <h2 className="exp-section-title">Explore Experiment Categories</h2>
            <p className="exp-section-sub">
              Pick a space topic to test gravity, orbits, rockets, or the entire Solar System.
            </p>
          </div>
          <button type="button" className="exp-link-btn" onClick={onOpenDiscovery}>
            <span>View All Experiments</span>
            <ArrowRight size={15} aria-hidden="true" />
          </button>
        </div>

        <div className="exp-categories-grid">
          {EXPERIMENT_CATEGORIES.map((category) => {
            const count = publishedExperiments.filter(
              (exp) => exp.categoryId === category.id
            ).length;
            return (
              <ExperimentCategoryCard
                key={category.id}
                category={category}
                experimentCount={count}
                onExplore={onExploreCategory}
              />
            );
          })}
        </div>
      </section>

      {/* Featured Experiments */}
      <section className="exp-section" aria-label="Featured Experiments">
        <div className="exp-section-head">
          <div>
            <h2 className="exp-section-title">Featured Experiments</h2>
            <p className="exp-section-sub">Great places to start testing your space ideas.</p>
          </div>
        </div>
        <div className="exp-cards-grid">
          {featuredExperiments.map((exp) => (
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
      </section>

      {/* Recently Added Experiments */}
      <section className="exp-section" aria-label="Recently Added Experiments">
        <div className="exp-section-head">
          <div>
            <h2 className="exp-section-title">Recently Added Experiments</h2>
            <p className="exp-section-sub">Freshly published labs ready for your curiosity.</p>
          </div>
        </div>
        <div className="exp-cards-grid">
          {recentExperiments.map((exp) => (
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
      </section>

      {/* Popular Experiments */}
      <section className="exp-section" aria-label="Popular Experiments">
        <div className="exp-section-head">
          <div>
            <h2 className="exp-section-title">Popular Experiments</h2>
            <p className="exp-section-sub">Top picks loved by young space explorers.</p>
          </div>
        </div>
        <div className="exp-cards-grid">
          {popularExperiments.map((exp) => (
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
      </section>
    </div>
  );
}

