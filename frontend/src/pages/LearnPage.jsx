import { useState } from 'react';
import { ArrowLeft, Bookmark, BookOpen, Compass, Sparkles } from 'lucide-react';
import { useLearn } from '../context/LearnContext';
import LearnHomePage from '../components/learn/LearnHomePage';
import SpaceUpdatesPage from '../components/learn/SpaceUpdatesPage';
import SpaceUpdateDetailPage from '../components/learn/SpaceUpdateDetailPage';
import LearningModulesPage from '../components/learn/LearningModulesPage';
import ModuleDetailPage from '../components/learn/ModuleDetailPage';
import LessonViewer from '../components/learn/LessonViewer';
import MyLearningPage from '../components/learn/MyLearningPage';
import '../components/learn/LearnAcademy.css';

export default function LearnPage({ onBackToHome }) {
  const {
    publishedUpdates,
    publishedModules,
    completedLessonIds,
    savedArticleIds,
    lastLessonRef,
    setLastLessonRef,
    markLessonComplete,
    toggleSaveArticle,
    loading,
    error,
    isDemo,
    operationError,
    operationSuccess,
    refreshLearning,
  } = useLearn();

  const [view, setView] = useState('home'); // 'home' | 'updates' | 'article' | 'modules' | 'module-detail' | 'lesson' | 'my-learning'
  const [selectedArticleId, setSelectedArticleId] = useState(null);
  const [selectedModuleId, setSelectedModuleId] = useState(null);
  const [selectedLessonId, setSelectedLessonId] = useState(null);
  const [moduleCategoryFilter, setModuleCategoryFilter] = useState('All');

  const selectedArticle = publishedUpdates.find((u) => u.id === selectedArticleId);
  const selectedModule = publishedModules.find((m) => m.id === selectedModuleId);
  const selectedLesson = selectedModule?.lessons.find(
    (l) => l.id === selectedLessonId
  );

  const openArticle = (article) => {
    setSelectedArticleId(article.id);
    setView('article');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openModule = (mod) => {
    setSelectedModuleId(mod.id);
    setView('module-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openLesson = (mod, lesson) => {
    setSelectedModuleId(mod.id);
    setSelectedLessonId(lesson.id);
    setLastLessonRef({ moduleId: mod.id, lessonId: lesson.id });
    setView('lesson');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="learn-page">
      <div className="container">
        {loading && <p role="status">Loading published learning content…</p>}
        {error && (
          <div className="auth-error" role="alert">
            <p>{error}</p>
            <button type="button" className="admin-btn-ghost" onClick={refreshLearning}>Try again</button>
          </div>
        )}
        {operationError && <p className="auth-error" role="alert">{operationError}</p>}
        {operationSuccess && <p className="kid-feedback-confirm" role="status">{operationSuccess}</p>}
        <div className="learn-topbar">
          <button type="button" className="btn-back-home" onClick={onBackToHome}>
            <ArrowLeft size={17} aria-hidden="true" />
            <span>Back to Home</span>
          </button>

          <nav className="learn-subnav" aria-label="Space Academy sections">
            <button
              type="button"
              className={`learn-subnav-btn ${view === 'home' ? 'is-active' : ''}`}
              onClick={() => setView('home')}
            >
              <Sparkles size={15} aria-hidden="true" />
              <span>Academy Home</span>
            </button>
            <button
              type="button"
              className={`learn-subnav-btn ${
                view === 'updates' || view === 'article' ? 'is-active' : ''
              }`}
              onClick={() => setView('updates')}
            >
              <BookOpen size={15} aria-hidden="true" />
              <span>Space Updates</span>
            </button>
            <button
              type="button"
              className={`learn-subnav-btn ${
                view === 'modules' || view === 'module-detail' || view === 'lesson'
                  ? 'is-active'
                  : ''
              }`}
              onClick={() => {
                setModuleCategoryFilter('All');
                setView('modules');
              }}
            >
              <Compass size={15} aria-hidden="true" />
              <span>Explore Learning</span>
            </button>
            <button
              type="button"
              className={`learn-subnav-btn ${view === 'my-learning' ? 'is-active' : ''}`}
              onClick={() => setView('my-learning')}
            >
              <Bookmark size={15} aria-hidden="true" />
              <span>My Learning</span>
            </button>
          </nav>
        </div>

        {view === 'home' && (
          <LearnHomePage
            updates={publishedUpdates}
            modules={publishedModules}
            completedLessonIds={completedLessonIds}
            savedArticleIds={savedArticleIds}
            lastLessonRef={lastLessonRef}
            onToggleSaveArticle={toggleSaveArticle}
            onGoToUpdates={() => setView('updates')}
            onGoToModules={(cat) => {
              setModuleCategoryFilter(cat || 'All');
              setView('modules');
            }}
            onOpenArticle={openArticle}
            onOpenModule={openModule}
            onOpenLesson={openLesson}
          />
        )}

        {view === 'updates' && (
          <SpaceUpdatesPage
            updates={publishedUpdates}
            savedArticleIds={savedArticleIds}
            isDemo={isDemo}
            onToggleSave={toggleSaveArticle}
            onSelectArticle={openArticle}
          />
        )}

        {view === 'article' && (
          <SpaceUpdateDetailPage
            article={selectedArticle}
            allPublishedUpdates={publishedUpdates}
            isSaved={savedArticleIds.includes(selectedArticle?.id)}
            onToggleSave={toggleSaveArticle}
            onBack={() => setView('updates')}
            onSelectArticle={openArticle}
          />
        )}

        {view === 'modules' && (
          <LearningModulesPage
            key={moduleCategoryFilter}
            modules={publishedModules}
            completedLessonIds={completedLessonIds}
            initialCategory={moduleCategoryFilter}
            onSelectModule={openModule}
          />
        )}

        {view === 'module-detail' && (
          <ModuleDetailPage
            moduleItem={selectedModule}
            completedLessonIds={completedLessonIds}
            onBack={() => setView('modules')}
            onStartLesson={(lesson) => openLesson(selectedModule, lesson)}
          />
        )}

        {view === 'lesson' && (
          <LessonViewer
            moduleItem={selectedModule}
            lesson={selectedLesson}
            isCompleted={completedLessonIds.includes(selectedLesson?.id)}
            onMarkComplete={(lessonId) => markLessonComplete(selectedModule.id, lessonId)}
            onBackToModule={() => setView('module-detail')}
            onSelectLesson={(lesson) => openLesson(selectedModule, lesson)}
          />
        )}

        {view === 'my-learning' && (
          <MyLearningPage
            modules={publishedModules}
            updates={publishedUpdates}
            completedLessonIds={completedLessonIds}
            savedArticleIds={savedArticleIds}
            lastLessonRef={lastLessonRef}
            onToggleSaveArticle={toggleSaveArticle}
            onOpenLesson={openLesson}
            onOpenModule={openModule}
            onOpenArticle={openArticle}
          />
        )}
      </div>
    </div>
  );
}

