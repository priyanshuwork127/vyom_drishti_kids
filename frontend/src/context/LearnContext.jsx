import { createContext, useContext, useMemo, useState } from 'react';
import {
  INITIAL_LEARNING_MODULES,
  INITIAL_SPACE_UPDATES,
} from '../data/learnDemoData';

const LearnContext = createContext(null);

export function LearnProvider({ children }) {
  const [spaceUpdates, setSpaceUpdates] = useState(INITIAL_SPACE_UPDATES);
  const [modules, setModules] = useState(INITIAL_LEARNING_MODULES);

  // Kid frontend demonstration progress state
  const [completedLessonIds, setCompletedLessonIds] = useState(['les-solar-intro']);
  const [savedArticleIds, setSavedArticleIds] = useState(['upd-jwst-exoplanet']);
  const [lastLessonRef, setLastLessonRef] = useState({
    moduleId: 'mod-planet-basics',
    lessonId: 'les-rocky-worlds',
  });

  // Published-only views for Kid Dashboard & Space Academy
  const publishedUpdates = useMemo(
    () => spaceUpdates.filter((u) => u.status === 'published'),
    [spaceUpdates]
  );

  const publishedModules = useMemo(
    () =>
      modules
        .filter((m) => m.status === 'published')
        .map((m) => ({
          ...m,
          lessons: [...m.lessons]
            .filter((l) => l.status === 'published')
            .sort((a, b) => a.order - b.order),
        })),
    [modules]
  );

  // Kid actions
  const markLessonComplete = (lessonId) => {
    setCompletedLessonIds((prev) =>
      prev.includes(lessonId) ? prev : [...prev, lessonId]
    );
  };

  const toggleSaveArticle = (articleId) => {
    setSavedArticleIds((prev) =>
      prev.includes(articleId)
        ? prev.filter((id) => id !== articleId)
        : [...prev, articleId]
    );
  };

  // Admin: Space Updates CRUD
  const addSpaceUpdate = (payload) => {
    const newItem = {
      ...payload,
      id: `upd-${Date.now()}`,
      publicationDate: payload.publicationDate || new Date().toISOString().slice(0, 10),
    };
    setSpaceUpdates((prev) => [newItem, ...prev]);
    return newItem;
  };

  const updateSpaceUpdate = (id, payload) => {
    setSpaceUpdates((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...payload } : item))
    );
  };

  const deleteSpaceUpdate = (id) => {
    setSpaceUpdates((prev) => prev.filter((item) => item.id !== id));
    setSavedArticleIds((prev) => prev.filter((savedId) => savedId !== id));
  };

  const togglePublishUpdate = (id) => {
    setSpaceUpdates((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, status: item.status === 'published' ? 'draft' : 'published' }
          : item
      )
    );
  };

  // Admin: Learning Modules CRUD
  const addModule = (payload) => {
    const newModule = {
      ...payload,
      id: `mod-${Date.now()}`,
      updatedAt: new Date().toISOString().slice(0, 10),
      lessons: payload.lessons || [],
    };
    setModules((prev) => [newModule, ...prev]);
    return newModule;
  };

  const updateModule = (id, payload) => {
    setModules((prev) =>
      prev.map((m) =>
        m.id === id
          ? { ...m, ...payload, updatedAt: new Date().toISOString().slice(0, 10) }
          : m
      )
    );
  };

  const deleteModule = (id) => {
    setModules((prev) => prev.filter((m) => m.id !== id));
  };

  const togglePublishModule = (id) => {
    setModules((prev) =>
      prev.map((m) =>
        m.id === id
          ? {
              ...m,
              status: m.status === 'published' ? 'draft' : 'published',
              updatedAt: new Date().toISOString().slice(0, 10),
            }
          : m
      )
    );
  };

  // Admin: Lesson CRUD + ordering inside a module
  const saveLesson = (moduleId, lessonPayload) => {
    setModules((prev) =>
      prev.map((m) => {
        if (m.id !== moduleId) return m;
        const exists = m.lessons.some((l) => l.id === lessonPayload.id);
        const nextLessons = exists
          ? m.lessons.map((l) => (l.id === lessonPayload.id ? { ...l, ...lessonPayload } : l))
          : [
              ...m.lessons,
              {
                ...lessonPayload,
                id: `les-${Date.now()}`,
                order: m.lessons.length + 1,
              },
            ];
        return {
          ...m,
          lessons: nextLessons.sort((a, b) => a.order - b.order),
          updatedAt: new Date().toISOString().slice(0, 10),
        };
      })
    );
  };

  const deleteLesson = (moduleId, lessonId) => {
    setModules((prev) =>
      prev.map((m) => {
        if (m.id !== moduleId) return m;
        const filtered = m.lessons
          .filter((l) => l.id !== lessonId)
          .map((l, idx) => ({ ...l, order: idx + 1 }));
        return { ...m, lessons: filtered };
      })
    );
  };

  const moveLessonOrder = (moduleId, lessonId, direction) => {
    setModules((prev) =>
      prev.map((m) => {
        if (m.id !== moduleId) return m;
        const sorted = [...m.lessons].sort((a, b) => a.order - b.order);
        const idx = sorted.findIndex((l) => l.id === lessonId);
        const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
        if (idx < 0 || targetIdx < 0 || targetIdx >= sorted.length) return m;
        const copy = [...sorted];
        const [moved] = copy.splice(idx, 1);
        copy.splice(targetIdx, 0, moved);
        return {
          ...m,
          lessons: copy.map((l, i) => ({ ...l, order: i + 1 })),
        };
      })
    );
  };

  return (
    <LearnContext.Provider
      value={{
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
        addSpaceUpdate,
        updateSpaceUpdate,
        deleteSpaceUpdate,
        togglePublishUpdate,
        addModule,
        updateModule,
        deleteModule,
        togglePublishModule,
        saveLesson,
        deleteLesson,
        moveLessonOrder,
      }}
    >
      {children}
    </LearnContext.Provider>
  );
}

export function useLearn() {
  const ctx = useContext(LearnContext);
  if (!ctx) throw new Error('useLearn must be used inside LearnProvider');
  return ctx;
}

