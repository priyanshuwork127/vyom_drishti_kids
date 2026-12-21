import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from './AuthContext';
import { apiRequest, getStoredToken } from '../services/apiClient';
import { INITIAL_EXPERIMENTS } from '../data/experimentsDemoData';

const ExperimentContext = createContext(null);
const DEMO_OBSERVATION = {
  id: 'obs-demo-1',
  experimentId: 'exp-planet-gravity',
  experimentTitle: 'Change Planet Gravity',
  whatChanged: 'Doubled Earth mass in the gravity slider',
  whatHappened: 'Surface gravity doubled from 9.81 m/s² to ~19.6 m/s²',
  note: 'My 60 kg astronaut felt twice as heavy even though their mass stayed 60 kg!',
  createdAt: 'Sample Observation',
};

function normalizeDefinition(item) {
  return { ...item, id: String(item._id || item.id) };
}

function getDefinitionId(attempt) {
  return String(attempt.definitionId?._id || attempt.definitionId || '');
}

function extractObservations(records) {
  return records.flatMap((attempt) => (attempt.observations || []).map((observation) => ({
    id: String(observation._id),
    attemptId: attempt._id,
    experimentId: getDefinitionId(attempt),
    experimentTitle: attempt.definitionId?.title || attempt.activityTitle,
    whatChanged: observation.whatChanged || '',
    whatHappened: observation.whatHappened || '',
    note: observation.note,
    createdAt: observation.createdAt ? new Date(observation.createdAt).toLocaleString() : '',
  })));
}

export function ExperimentProvider({ children }) {
  const { user } = useAuth();
  const isKid = user?.role === 'kid';
  const isDemo = getStoredToken()?.startsWith('demo-token-') || false;
  const [experiments, setExperiments] = useState(isDemo ? INITIAL_EXPERIMENTS : []);
  const [attempts, setAttempts] = useState([]);
  const [badges, setBadges] = useState([]);
  const [observations, setObservations] = useState(isDemo ? [DEMO_OBSERVATION] : []);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [operationError, setOperationError] = useState('');

  const refreshExperiments = useCallback(async () => {
    if (!isKid || isDemo) return;
    setLoading(true);
    setError('');
    setExperiments([]);
    setAttempts([]);
    setObservations([]);
    try {
      const [definitionsData, attemptsData, badgesData] = await Promise.all([
        apiRequest('/api/kid/experiment-definitions'),
        apiRequest('/api/kid/experiments'),
        apiRequest('/api/kid/badges'),
      ]);
      setExperiments((definitionsData.items || []).map(normalizeDefinition));
      setAttempts(attemptsData.items || []);
      setObservations(extractObservations(attemptsData.items || []));
      setBadges(badgesData.items || []);
    } catch (requestError) {
      setExperiments([]);
      setAttempts([]);
      setBadges([]);
      setObservations([]);
      setError(requestError.message || 'Could not load experiments.');
    } finally {
      setLoading(false);
    }
  }, [isKid, isDemo]);

  useEffect(() => {
    if (isKid && !isDemo) refreshExperiments();
    else if (isDemo && isKid) {
      setExperiments(INITIAL_EXPERIMENTS);
      setAttempts([]);
      setBadges([]);
      apiRequest('/api/kid/badges').then((data) => setBadges(data.items || [])).catch(() => setBadges([]));
      setObservations([DEMO_OBSERVATION]);
      setError('');
    } else {
      setExperiments([]);
      setAttempts([]);
      setBadges([]);
      setObservations([]);
    }
  }, [isKid, isDemo, user?.id, refreshExperiments]);

  const publishedExperiments = useMemo(
    () => experiments.filter((experiment) => isDemo ? experiment.status === 'published' : true),
    [experiments, isDemo]
  );
  const startedExperimentIds = useMemo(() => [...new Set(attempts
    .filter((item) => item.status === 'started')
    .map(getDefinitionId).filter(Boolean))], [attempts]);
  const completedExperimentIds = useMemo(() => [...new Set(attempts
    .filter((item) => item.status === 'completed')
    .map(getDefinitionId).filter(Boolean))], [attempts]);
  const savedExperimentIds = useMemo(() => [...new Set(attempts
    .filter((item) => item.status === 'saved')
    .map(getDefinitionId).filter(Boolean))], [attempts]);
  const recentExperimentIds = useMemo(() => [...new Set(attempts
    .map(getDefinitionId).filter(Boolean))].slice(0, 8), [attempts]);

  const saveAttempt = useCallback(async (definition, status, summary = '', metrics = {}) => {
    const existing = attempts.find((item) => getDefinitionId(item) === definition.id && item.status === 'started');
    const existingSaved = attempts.find((item) => getDefinitionId(item) === definition.id && item.status === 'saved');
    const existingCompleted = attempts.find((item) => getDefinitionId(item) === definition.id && item.status === 'completed');
    if (status === 'saved' && existingSaved) return existingSaved;
    if (status === 'started' && existing) return existing;
    if (status === 'completed' && !existing && existingCompleted) return existingCompleted;
    if (status === 'completed' && existing?._id) {
      const data = await apiRequest(`/api/kid/experiments/${existing._id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status, summary, metrics }),
      });
      setAttempts((previous) => previous.map((item) => item._id === existing._id ? data.item : item));
      return data.item;
    }
    const data = await apiRequest('/api/kid/experiments', {
      method: 'POST',
      body: JSON.stringify({
        definitionId: definition.id,
        labName: definition.workspaceType?.startsWith('planet') ? 'Planet Lab'
          : definition.workspaceType?.startsWith('satellite') ? 'Satellite Lab'
            : definition.workspaceType?.startsWith('rocket') ? 'Rocket Builder' : 'Solar System Playground',
        activityTitle: definition.title,
        summary,
        metrics,
        status,
      }),
    });
    setAttempts((previous) => [data.item, ...previous]);
    return data.item;
  }, [attempts]);

  const markExperimentStarted = useCallback(async (experimentId) => {
    const definition = publishedExperiments.find((item) => item.id === experimentId);
    if (!definition) return false;
    setOperationError('');
    try {
      await saveAttempt(definition, 'started');
      return true;
    } catch (requestError) {
      setOperationError(requestError.message || 'Could not start this experiment.');
      return false;
    }
  }, [publishedExperiments, saveAttempt]);

  const toggleExperimentCompleted = useCallback(async (experimentId, summary = '') => {
    const definition = publishedExperiments.find((item) => item.id === experimentId);
    if (!definition) return false;
    setOperationError('');
    try {
      await saveAttempt(definition, 'completed', typeof summary === 'string' ? summary : JSON.stringify(summary || {}));
      return true;
    } catch (requestError) {
      setOperationError(requestError.message || 'Could not save experiment results.');
      return false;
    }
  }, [publishedExperiments, saveAttempt]);

  const toggleSaveExperiment = useCallback(async (experimentId) => {
    const definition = publishedExperiments.find((item) => item.id === experimentId);
    if (!definition) return false;
    setOperationError('');
    try {
      const isSaved = attempts.some((item) => getDefinitionId(item) === experimentId && item.status === 'saved');
      if (!isSaved) await saveAttempt(definition, 'saved');
      return true;
    } catch (requestError) {
      setOperationError(requestError.message || 'Could not save this experiment.');
      return false;
    }
  }, [attempts, publishedExperiments, saveAttempt]);

  const addObservation = useCallback(async ({ experimentId, experimentTitle, whatChanged, whatHappened, note }) => {
    const cleanNote = String(note || '').trim();
    if (!cleanNote) return false;
    const newObservation = {
      id: `obs-${Date.now()}`,
      experimentId,
      experimentTitle,
      whatChanged: String(whatChanged || '').trim(),
      whatHappened: String(whatHappened || '').trim(),
      note: cleanNote,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    if (isDemo) {
      setObservations((previous) => [newObservation, ...previous]);
      return true;
    }
    const attempt = attempts.find((item) => getDefinitionId(item) === experimentId);
    if (!attempt?._id) {
      setOperationError('Start this experiment before saving an observation.');
      return false;
    }
    try {
      const data = await apiRequest(`/api/kid/experiments/${attempt._id}/observations`, {
        method: 'POST',
        body: JSON.stringify({ note: cleanNote, whatChanged: newObservation.whatChanged, whatHappened: newObservation.whatHappened }),
      });
      setAttempts((previous) => previous.map((item) => item._id === attempt._id ? data.item : item));
      setObservations(extractObservations(attempts.map((item) => item._id === attempt._id ? data.item : item)));
      setOperationError('');
      return true;
    } catch (requestError) {
      setOperationError(requestError.message || 'Could not save your observation.');
      return false;
    }
  }, [attempts, isDemo]);

  const deleteObservation = useCallback(async (observationId) => {
    const observation = observations.find((item) => item.id === observationId);
    if (!observation) return false;
    if (isDemo) {
      setObservations((previous) => previous.filter((item) => item.id !== observationId));
      return true;
    }
    try {
      const data = await apiRequest(`/api/kid/experiments/${observation.attemptId}/observations/${observationId}`, { method: 'DELETE' });
      setAttempts((previous) => previous.map((item) => item._id === observation.attemptId ? data.item : item));
      setObservations(extractObservations(attempts.map((item) => item._id === observation.attemptId ? data.item : item)));
      return true;
    } catch (requestError) {
      setOperationError(requestError.message || 'Could not remove your observation.');
      return false;
    }
  }, [attempts, isDemo, observations]);

  const noopAdminAction = useCallback(() => null, []);
  const value = useMemo(() => ({
    experiments,
    publishedExperiments,
    startedExperimentIds,
    completedExperimentIds,
    recentExperimentIds,
    savedExperimentIds,
    observations,
    attempts,
    badges,
    loading,
    error,
    isDemo,
    operationError,
    refreshExperiments,
    markExperimentStarted,
    toggleExperimentCompleted,
    toggleSaveExperiment,
    addObservation,
    deleteObservation,
    addExperiment: noopAdminAction,
    updateExperiment: noopAdminAction,
    deleteExperiment: noopAdminAction,
    togglePublishExperiment: noopAdminAction,
  }), [
    experiments, publishedExperiments, startedExperimentIds, completedExperimentIds,
    recentExperimentIds, savedExperimentIds, observations, attempts, badges, loading, error, isDemo,
    operationError, refreshExperiments, markExperimentStarted, toggleExperimentCompleted,
    toggleSaveExperiment, addObservation, deleteObservation, noopAdminAction,
  ]);

  return <ExperimentContext.Provider value={value}>{children}</ExperimentContext.Provider>;
}

export function useExperiments() {
  const ctx = useContext(ExperimentContext);
  if (!ctx) throw new Error('useExperiments must be used inside ExperimentProvider');
  return ctx;
}
