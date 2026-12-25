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
          <img
            src="/assets/kid-astronaut-moon.jpg"
            alt="Friendly Vyom Drishti astronaut ready for space experiments"
            className="exp-hero-astro"
          />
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

