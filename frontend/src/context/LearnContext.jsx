import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from './AuthContext';
import { apiRequest, getStoredToken } from '../services/apiClient';
import { INITIAL_LEARNING_MODULES, INITIAL_SPACE_UPDATES } from '../data/learnDemoData';

const LearnContext = createContext(null);
const DEMO_COMPLETED_LESSONS = ['les-solar-intro'];

function normalizeModule(module) {
  return {
    ...module,
    id: String(module._id || module.id),
    lessons: (module.lessons || []).map((lesson) => ({
      ...lesson,
      completed: Boolean(lesson.completed),
    })),
  };
}

function normalizeUpdate(update) {
  return { ...update, id: String(update._id || update.id) };
}

export function LearnProvider({ children }) {
  const { user } = useAuth();
  const isKid = user?.role === 'kid';
  const isDemo = getStoredToken()?.startsWith('demo-token-') || false;
  const [spaceUpdates, setSpaceUpdates] = useState(isDemo ? INITIAL_SPACE_UPDATES : []);
  const [modules, setModules] = useState(isDemo ? INITIAL_LEARNING_MODULES : []);
  const [completedLessonIds, setCompletedLessonIds] = useState(isDemo ? DEMO_COMPLETED_LESSONS : []);
  const [savedArticleIds, setSavedArticleIds] = useState([]);
  const [lastLessonRef, setLastLessonRef] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [operationError, setOperationError] = useState('');
  const [operationSuccess, setOperationSuccess] = useState('');

  const refreshLearning = useCallback(async () => {
    if (!isKid || isDemo) return;
    setLoading(true);
    setError('');
    setModules([]);
    setSpaceUpdates([]);
    setCompletedLessonIds([]);
    try {
      const [modulesData, updatesData, progressData] = await Promise.all([
        apiRequest('/api/kid/learning/modules'),
        apiRequest('/api/kid/learning/updates'),
        apiRequest('/api/kid/learning/progress'),
      ]);
      setModules((modulesData.items || []).map(normalizeModule));
      setSpaceUpdates((updatesData.items || []).map(normalizeUpdate));
      const completed = (progressData.items || []).map((item) => item.lessonId);
      setCompletedLessonIds(completed);
    } catch (requestError) {
      setModules([]);
      setSpaceUpdates([]);
      setCompletedLessonIds([]);
      setError(requestError.message || 'Could not load learning content.');
    } finally {
      setLoading(false);
    }
  }, [isKid, isDemo]);

  useEffect(() => {
    if (isKid && !isDemo) refreshLearning();
    else if (isDemo && isKid) {
      setModules(INITIAL_LEARNING_MODULES);
      setSpaceUpdates(INITIAL_SPACE_UPDATES);
      setCompletedLessonIds(DEMO_COMPLETED_LESSONS);
      setError('');
    } else {
      setModules([]);
      setSpaceUpdates([]);
      setCompletedLessonIds([]);
    }
  }, [isKid, isDemo, refreshLearning, user?.id]);

  const publishedUpdates = useMemo(
    () => spaceUpdates.filter((update) => update.status === 'published'),
    [spaceUpdates]
  );
  const publishedModules = useMemo(
    () => modules
      .filter((module) => module.status === 'published')
      .map((module) => ({
        ...module,
        lessons: (module.lessons || [])
          .filter((lesson) => lesson.status === 'published')
          .sort((a, b) => a.order - b.order),
      })),
    [modules]
  );

  const markLessonComplete = useCallback(async (moduleId, lessonId) => {
    if (!moduleId || !lessonId) return false;
    setOperationError('');
    setOperationSuccess('');
    if (isDemo) {
      setCompletedLessonIds((previous) => previous.includes(lessonId) ? previous : [...previous, lessonId]);
      setOperationSuccess('Lesson completion saved for this demo session.');
      return true;
    }
    try {
      await apiRequest(`/api/kid/learning/modules/${encodeURIComponent(moduleId)}/lessons/${encodeURIComponent(lessonId)}/complete`, { method: 'POST' });
      setCompletedLessonIds((previous) => previous.includes(lessonId) ? previous : [...previous, lessonId]);
      setOperationSuccess('Lesson completion saved.');
      return true;
    } catch (requestError) {
      setOperationError(requestError.message || 'Could not save lesson completion.');
      return false;
    }
  }, [isDemo]);

  const toggleSaveArticle = useCallback((articleId) => {
    setSavedArticleIds((previous) => previous.includes(articleId)
      ? previous.filter((id) => id !== articleId)
      : [...previous, articleId]);
  }, []);

  const value = {
    spaceUpdates,
    modules,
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
  };

  return <LearnContext.Provider value={value}>{children}</LearnContext.Provider>;
}

export function useLearn() {
  const ctx = useContext(LearnContext);
  if (!ctx) throw new Error('useLearn must be used inside LearnProvider');
  return ctx;
}
