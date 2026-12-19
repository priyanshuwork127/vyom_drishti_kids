import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { INITIAL_EXPERIMENTS } from '../data/experimentsDemoData';

const ExperimentContext = createContext(null);

export function ExperimentProvider({ children }) {
  const [experiments, setExperiments] = useState(INITIAL_EXPERIMENTS);
  const [startedExperimentIds, setStartedExperimentIds] = useState(['exp-planet-gravity']);
  const [completedExperimentIds, setCompletedExperimentIds] = useState([]);
  const [recentExperimentIds, setRecentExperimentIds] = useState(['exp-planet-gravity']);
  const [savedExperimentIds, setSavedExperimentIds] = useState(['exp-rocket-launch']);
  const [observations, setObservations] = useState([
    {
      id: 'obs-demo-1',
      experimentId: 'exp-planet-gravity',
      experimentTitle: 'Change Planet Gravity',
      whatChanged: 'Doubled Earth mass in the gravity slider',
      whatHappened: 'Surface gravity doubled from 9.81 m/s² to ~19.6 m/s²',
      note: 'My 60 kg astronaut felt twice as heavy even though their mass stayed 60 kg!',
      createdAt: 'Sample Observation',
    },
  ]);

  const publishedExperiments = useMemo(
    () => experiments.filter((exp) => exp.status === 'published'),
    [experiments]
  );

  const markExperimentStarted = useCallback((experimentId) => {
    if (!experimentId) return;
    setStartedExperimentIds((prev) =>
      prev.includes(experimentId) ? prev : [...prev, experimentId]
    );
    setRecentExperimentIds((prev) => [
      experimentId,
      ...prev.filter((id) => id !== experimentId),
    ].slice(0, 8));
  }, []);

  const toggleExperimentCompleted = useCallback((experimentId) => {
    if (!experimentId) return;
    setStartedExperimentIds((prev) =>
      prev.includes(experimentId) ? prev : [...prev, experimentId]
    );
    setCompletedExperimentIds((prev) =>
      prev.includes(experimentId)
        ? prev.filter((id) => id !== experimentId)
        : [...prev, experimentId]
    );
  }, []);

  const toggleSaveExperiment = useCallback((experimentId) => {
    if (!experimentId) return;
    setSavedExperimentIds((prev) =>
      prev.includes(experimentId)
        ? prev.filter((id) => id !== experimentId)
        : [...prev, experimentId]
    );
  }, []);

  const addObservation = useCallback(({ experimentId, experimentTitle, whatChanged, whatHappened, note }) => {
    const cleanNote = String(note || '').trim();
    if (!cleanNote) return false;
    const entry = {
      id: `obs-${Date.now()}`,
      experimentId,
      experimentTitle,
      whatChanged: String(whatChanged || '').trim(),
      whatHappened: String(whatHappened || '').trim(),
      note: cleanNote,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setObservations((prev) => [entry, ...prev]);
    return true;
  }, []);

  const deleteObservation = useCallback((obsId) => {
    setObservations((prev) => prev.filter((item) => item.id !== obsId));
  }, []);

  // Admin CRUD actions (React state only for frontend phase)
  const addExperiment = useCallback((payload) => {
    const created = {
      ...payload,
      id: `exp-${Date.now()}`,
      popularScore: 50,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setExperiments((prev) => [created, ...prev]);
    return created;
  }, []);

  const updateExperiment = useCallback((experimentId, updates) => {
    setExperiments((prev) =>
      prev.map((item) => (item.id === experimentId ? { ...item, ...updates } : item))
    );
  }, []);

  const deleteExperiment = useCallback((experimentId) => {
    setExperiments((prev) => prev.filter((item) => item.id !== experimentId));
  }, []);

  const togglePublishExperiment = useCallback((experimentId) => {
    setExperiments((prev) =>
      prev.map((item) =>
        item.id === experimentId
          ? { ...item, status: item.status === 'published' ? 'draft' : 'published' }
          : item
      )
    );
  }, []);

  const value = useMemo(
    () => ({
      experiments,
      publishedExperiments,
      startedExperimentIds,
      completedExperimentIds,
      recentExperimentIds,
      savedExperimentIds,
      observations,
      markExperimentStarted,
      toggleExperimentCompleted,
      toggleSaveExperiment,
      addObservation,
      deleteObservation,
      addExperiment,
      updateExperiment,
      deleteExperiment,
      togglePublishExperiment,
    }),
    [
      experiments,
      publishedExperiments,
      startedExperimentIds,
      completedExperimentIds,
      recentExperimentIds,
      savedExperimentIds,
      observations,
      markExperimentStarted,
      toggleExperimentCompleted,
      toggleSaveExperiment,
      addObservation,
      deleteObservation,
      addExperiment,
      updateExperiment,
      deleteExperiment,
      togglePublishExperiment,
    ]
  );

  return <ExperimentContext.Provider value={value}>{children}</ExperimentContext.Provider>;
}

export function useExperiments() {
  const ctx = useContext(ExperimentContext);
  if (!ctx) {
    throw new Error('useExperiments must be used inside ExperimentProvider');
  }
  return ctx;
}

