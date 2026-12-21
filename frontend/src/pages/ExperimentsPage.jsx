import { useState } from 'react';
import { ArrowLeft, Compass, FlaskConical, Home, Info, UserCheck } from 'lucide-react';
import { EXPERIMENT_DEMO_NOTICE } from '../data/experimentsDemoData';
import { useExperiments } from '../context/ExperimentContext';
import ExperimentHomePage from '../components/experiments/ExperimentHomePage';
import ExperimentDiscoveryPage from '../components/experiments/ExperimentDiscoveryPage';
import ExperimentWorkspace from '../components/experiments/ExperimentWorkspace';
import MyExperimentsPage from '../components/experiments/MyExperimentsPage';
import '../components/experiments/ExperimentsLab.css';

export default function ExperimentsPage({ onBackToHome }) {
  const {
    publishedExperiments,
    markExperimentStarted,
    loading,
    error,
    isDemo,
    operationError,
    refreshExperiments,
  } = useExperiments();

  const [view, setView] = useState('home'); // 'home' | 'discover' | 'my-experiments' | 'workspace'
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activeExperimentId, setActiveExperimentId] = useState(null);

  const activeExperiment =
    publishedExperiments.find((exp) => exp.id === activeExperimentId) || null;

  const handleStartExperiment = async (experiment) => {
    if (!experiment) return;
    const started = await markExperimentStarted(experiment.id);
    if (!started) return;
    setActiveExperimentId(experiment.id);
    setView('workspace');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExploreCategory = (categoryId) => {
    setSelectedCategory(categoryId);
    setView('discover');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="exp-page">
      <div className="container">
        {loading && <p role="status">Loading published experiments and your history…</p>}
        {error && (
          <div className="auth-error" role="alert">
            <p>{error}</p>
            <button type="button" className="admin-btn-ghost" onClick={refreshExperiments}>Try again</button>
          </div>
        )}
        {operationError && <p className="auth-error" role="alert">{operationError}</p>}
        <div className="exp-top-bar">
          <button type="button" className="exp-back-btn" onClick={onBackToHome}>
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Back to Home</span>
          </button>

          <nav className="exp-subnav" aria-label="Experiment Lab navigation">
            <button
              type="button"
              className={`exp-subnav-btn ${view === 'home' ? 'is-active' : ''}`}
              onClick={() => setView('home')}
            >
              <Home size={15} aria-hidden="true" />
              <span>Lab Home</span>
            </button>

            <button
              type="button"
              className={`exp-subnav-btn ${view === 'discover' ? 'is-active' : ''}`}
              onClick={() => {
                setSelectedCategory('all');
                setView('discover');
              }}
            >
              <Compass size={15} aria-hidden="true" />
              <span>All Experiments</span>
            </button>

            <button
              type="button"
              className={`exp-subnav-btn ${view === 'my-experiments' ? 'is-active' : ''}`}
              onClick={() => setView('my-experiments')}
            >
              <UserCheck size={15} aria-hidden="true" />
              <span>My Experiments</span>
            </button>

            {activeExperiment && view !== 'workspace' && (
              <button
                type="button"
                className="exp-subnav-btn"
                onClick={() => setView('workspace')}
              >
                <FlaskConical size={15} aria-hidden="true" />
                <span>Resume: {activeExperiment.title}</span>
              </button>
            )}
          </nav>
        </div>

        {isDemo && (
          <div className="exp-demo-banner" role="note">
            <Info size={16} aria-hidden="true" />
            <span>{EXPERIMENT_DEMO_NOTICE}</span>
          </div>
        )}

        {view === 'workspace' && activeExperiment ? (
          <ExperimentWorkspace
            experiment={activeExperiment}
            onBack={() => setView('discover')}
          />
        ) : view === 'discover' ? (
          <ExperimentDiscoveryPage
            key={selectedCategory}
            initialCategory={selectedCategory}
            onStartExperiment={handleStartExperiment}
          />
        ) : view === 'my-experiments' ? (
          <MyExperimentsPage
            onStartExperiment={handleStartExperiment}
            onOpenDiscovery={() => {
              setSelectedCategory('all');
              setView('discover');
            }}
          />
        ) : (
          <ExperimentHomePage
            onExploreCategory={handleExploreCategory}
            onOpenDiscovery={() => {
              setSelectedCategory('all');
              setView('discover');
            }}
            onOpenMyExperiments={() => setView('my-experiments')}
            onStartExperiment={handleStartExperiment}
          />
        )}
      </div>
    </div>
  );
}

