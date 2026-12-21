import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Calculator, Globe, Orbit, Sparkles } from 'lucide-react';
import { PLANETS_DATA } from '../data/planetsData';
import { loadCustomPlanets, saveCustomPlanets } from '../data/customPlanetsStorage';
import { fetchSpaceCatalog } from '../services/spaceCatalogService';
import { apiRequest } from '../services/apiClient';
import { useAuth } from '../context/AuthContext';
import {
  createInitialSimulationState,
  evaluatePlanetExperiment,
  getDefaultExperimentParams,
  getVelocitySliderBounds,
  stepPlanetSimulation,
} from '../simulation/planetSimulation';
import PlanetSelector from './PlanetSelector';
import PlanetCreatorPanel from './PlanetCreatorPanel';
import PlanetOrbitCanvas from './PlanetOrbitCanvas';
import PlanetControls from './PlanetControls';
import PlanetExperimentResults from './PlanetExperimentResults';
import PlanetLearningPanel from './PlanetLearningPanel';
import PlanetComparison from './PlanetComparison';
import './PlanetLabPage.css';

function getInitialPlayState() {
  if (typeof window !== 'undefined' && window.matchMedia) {
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  return true;
}

export default function PlanetLabPage({ onBackToHome, onOpenSolarPlayground }) {
  const { user } = useAuth();
  const [customPlanets, setCustomPlanets] = useState(() => loadCustomPlanets(user?.id));
  const [planets, setPlanets] = useState(PLANETS_DATA);
  const [catalogStatus, setCatalogStatus] = useState('loading');
  const [catalogError, setCatalogError] = useState('');
  const [selectedPlanetId, setSelectedPlanetId] = useState('earth');
  const [mode, setMode] = useState('simple');
  const [isPlaying, setIsPlaying] = useState(getInitialPlayState);
  const [speedMultiplier, setSpeedMultiplier] = useState(1);

  const [isCreatorOpen, setIsCreatorOpen] = useState(false);
  const [editingPlanet, setEditingPlanet] = useState(null);

  const allPlanets = [...planets, ...customPlanets];
  const selectedPlanet =
    allPlanets.find((planet) => planet.id === selectedPlanetId) || planets[0] || PLANETS_DATA[2];

  const [params, setParams] = useState(() => getDefaultExperimentParams(selectedPlanet));
  const [simState, setSimState] = useState(() =>
    createInitialSimulationState(getDefaultExperimentParams(selectedPlanet))
  );

  const [comparePlanetAId, setComparePlanetAId] = useState('earth');
  const [comparePlanetBId, setComparePlanetBId] = useState('jupiter');
  const [saveMessage, setSaveMessage] = useState('');
  const [saveError, setSaveError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const loadPlanets = useCallback(async () => {
    setCatalogStatus('loading');
    setCatalogError('');
    try {
      const items = await fetchSpaceCatalog('planet');
      if (items.length === 0) {
        setPlanets([]);
        setCatalogStatus('empty');
        return;
      }
      setPlanets(items);
      const initialPlanet = items.find((planet) => planet.id === 'earth') || items[0];
      setSelectedPlanetId(initialPlanet.id);
      const defaults = getDefaultExperimentParams(initialPlanet);
      setParams(defaults);
      setSimState(createInitialSimulationState(defaults));
      setCatalogStatus('ready');
    } catch (requestError) {
      setPlanets([]);
      setCatalogError(requestError.message || 'Could not load the planet catalog.');
      setCatalogStatus('error');
    }
  }, []);

  useEffect(() => {
    loadPlanets();
  }, [loadPlanets]);

  // Unified 2D simulation loop driving both SVG orbit animation and live telemetry
  useEffect(() => {
    if (!isPlaying || catalogStatus !== 'ready') return undefined;

    let frameId = null;
    let lastTimestamp = null;

    const tick = (timestamp) => {
      if (lastTimestamp === null) {
        lastTimestamp = timestamp;
      }
      const deltaSeconds = Math.min((timestamp - lastTimestamp) / 1000, 0.08);
      lastTimestamp = timestamp;

      setSimState((prev) =>
        stepPlanetSimulation(prev, params, deltaSeconds, speedMultiplier)
      );

      frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);
    return () => {
      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
      }
    };
  }, [catalogStatus, isPlaying, params, speedMultiplier]);

  const handleSelectPlanet = (planetId) => {
    const nextPlanet =
      allPlanets.find((planet) => planet.id === planetId) || PLANETS_DATA[2];
    const nextDefaults = getDefaultExperimentParams(nextPlanet);
    setSelectedPlanetId(nextPlanet.id);
    setParams(nextDefaults);
    setSimState(createInitialSimulationState(nextDefaults));
  };

  const handleUpdateParam = (key, value) => {
    const next = { ...params, [key]: value };
    if (key === 'distanceM') {
      const bounds = getVelocitySliderBounds(value);
      if (next.velocityMs < bounds.minMs) next.velocityMs = bounds.minMs;
      if (next.velocityMs > bounds.maxMs) next.velocityMs = bounds.maxMs;
    }

    setParams(next);
    if (key === 'distanceM' || key === 'velocityMs') {
      setSimState(createInitialSimulationState(next));
    }
  };

  const handleMatchCircularVelocity = () => {
    const { circularSpeedMs } = getVelocitySliderBounds(params.distanceM);
    handleUpdateParam('velocityMs', circularSpeedMs);
  };

  const handleResetOrbit = () => {
    setSimState(createInitialSimulationState(params));
  };

  const handleResetToOriginal = () => {
    const defaults = getDefaultExperimentParams(selectedPlanet);
    setParams(defaults);
    setSimState(createInitialSimulationState(defaults));
  };

  const handleOpenCreator = () => {
    setEditingPlanet(null);
    setIsCreatorOpen(true);
  };

  const handleEditCustomPlanet = (planet) => {
    setEditingPlanet(planet);
    setIsCreatorOpen(true);
  };

  const handleSaveCustomPlanet = (savedPlanet, isEdit) => {
    const nextCustomPlanets = isEdit
      ? customPlanets.map((p) => (p.id === savedPlanet.id ? savedPlanet : p))
      : [...customPlanets, savedPlanet];

    setCustomPlanets(nextCustomPlanets);
    saveCustomPlanets(nextCustomPlanets, user?.id);

    const nextDefaults = getDefaultExperimentParams(savedPlanet);
    setSelectedPlanetId(savedPlanet.id);
    setParams(nextDefaults);
    setSimState(createInitialSimulationState(nextDefaults));
    setIsCreatorOpen(false);
    setEditingPlanet(null);
  };

  const handleDeleteCustomPlanet = (planetId) => {
    const nextCustomPlanets = customPlanets.filter((p) => p.id !== planetId);
    setCustomPlanets(nextCustomPlanets);
    saveCustomPlanets(nextCustomPlanets, user?.id);

    if (selectedPlanetId === planetId) {
      const fallback = planets.find((planet) => planet.id === 'earth') || planets[0] || PLANETS_DATA[2];
      const fallbackDefaults = getDefaultExperimentParams(fallback);
      setSelectedPlanetId(fallback.id);
      setParams(fallbackDefaults);
      setSimState(createInitialSimulationState(fallbackDefaults));
    }

    if (comparePlanetAId === planetId) setComparePlanetAId('earth');
    if (comparePlanetBId === planetId) setComparePlanetBId('jupiter');
  };

  const handleSwapPlanets = () => {
    setComparePlanetAId(comparePlanetBId);
    setComparePlanetBId(comparePlanetAId);
  };

  const experiment = evaluatePlanetExperiment(selectedPlanet, params);

  const handleSaveExperiment = async () => {
    setIsSaving(true);
    setSaveMessage('');
    setSaveError('');
    const summary = `Completed a Planet Lab simulation for ${selectedPlanet.name}.`;
    const metrics = { planetId: selectedPlanet.id, params, result: experiment.modifiedOrbit };
    try {
      const { item: attempt } = await apiRequest('/api/kid/experiments', {
        method: 'POST',
        body: JSON.stringify({
          labName: 'Planet Lab',
          activityTitle: `${selectedPlanet.name} gravity and orbit test`,
          summary: '',
          status: 'started',
          metrics,
        }),
      });
      if (!attempt?._id) throw new Error('The Planet Lab attempt could not be started.');
      await apiRequest(`/api/kid/experiments/${attempt._id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'completed', summary, metrics }),
      });
      setSaveMessage('Completed Planet Lab activity saved to your account.');
    } catch (error) {
      setSaveError(error.message || 'Could not save this experiment.');
    } finally {
      setIsSaving(false);
    }
  };

  if (catalogStatus !== 'ready') {
    return (
      <div className="planet-lab-page">
        <div className="container">
          {catalogStatus === 'loading' ? (
            <p role="status">Loading planet catalog…</p>
          ) : (
            <div className="auth-error" role="alert">
              <p>{catalogStatus === 'empty' ? 'No active planets are saved in the space catalog yet.' : catalogError}</p>
              <button type="button" className="admin-btn-ghost" onClick={loadPlanets}>Try again</button>
            </div>
          )}
          <button type="button" className="btn-back-home" onClick={onBackToHome}>Back to Home</button>
        </div>
      </div>
    );
  }

  return (
    <div className="planet-lab-page">
      <div className="container">
        <div className="planet-lab-topbar">
          <button
            type="button"
            className="btn-back-home"
            onClick={onBackToHome}
          >
            <ArrowLeft size={18} aria-hidden="true" />
            <span>Back to Home</span>
          </button>

          <div className="planet-lab-topbar-right">
            <div className="mode-switch-group" role="group" aria-label="Lab mode">
              <button
                type="button"
                className={`mode-switch-btn ${mode === 'simple' ? 'is-active' : ''}`}
                onClick={() => setMode('simple')}
                aria-pressed={mode === 'simple'}
              >
                <Sparkles size={14} aria-hidden="true" />
                <span>Simple Mode</span>
              </button>
              <button
                type="button"
                className={`mode-switch-btn ${mode === 'advanced' ? 'is-active' : ''}`}
                onClick={() => setMode('advanced')}
                aria-pressed={mode === 'advanced'}
              >
                <Calculator size={14} aria-hidden="true" />
                <span>Advanced Mode</span>
              </button>
            </div>

            <button
              type="button"
              className="btn-open-playground"
              onClick={onOpenSolarPlayground}
            >
              <Orbit size={15} aria-hidden="true" />
              <span>Solar System Playground</span>
            </button>

            <div className="planet-lab-badge">
              <Globe size={15} aria-hidden="true" />
              <span>Planet Lab • 2D Physics Sandbox</span>
            </div>
          </div>
        </div>

        <header className="planet-lab-hero">
          <h1 className="planet-lab-title">
            Interactive <span className="planet-lab-title-accent">Planet Lab</span>
          </h1>
          <p className="planet-lab-subtitle">
            Pick a planet—or create your own world—then adjust mass, size, Sun distance, or speed to watch gravity and orbits respond!
          </p>
        </header>

        <PlanetSelector
          planets={allPlanets}
          selectedPlanetId={selectedPlanet.id}
          onSelectPlanet={handleSelectPlanet}
          onOpenCreator={handleOpenCreator}
          onEditCustomPlanet={handleEditCustomPlanet}
          onDeleteCustomPlanet={handleDeleteCustomPlanet}
        />

        <div className="planet-lab-workspace">
          <PlanetOrbitCanvas
            planet={selectedPlanet}
            params={params}
            originalParams={experiment.originalParams}
            simState={simState}
            orbitAnalysis={experiment.modifiedOrbit}
            isPlaying={isPlaying}
            onTogglePlay={() => setIsPlaying((prev) => !prev)}
            onResetOrbit={handleResetOrbit}
            speedMultiplier={speedMultiplier}
            onChangeSpeed={setSpeedMultiplier}
          />

          <PlanetControls
            planet={selectedPlanet}
            params={params}
            originalParams={experiment.originalParams}
            isModified={experiment.isModified}
            mode={mode}
            onUpdateParam={handleUpdateParam}
            onMatchCircularVelocity={handleMatchCircularVelocity}
            onResetToOriginal={handleResetToOriginal}
          />
        </div>

        <PlanetExperimentResults
          planet={selectedPlanet}
          experiment={experiment}
          mode={mode}
          onResetToOriginal={handleResetToOriginal}
        />

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', margin: '1rem 0' }}>
          <button type="button" className="admin-btn-primary" disabled={isSaving} onClick={handleSaveExperiment}>
            {isSaving ? 'Saving…' : 'Save This Experiment'}
          </button>
          {saveMessage && <span role="status">{saveMessage}</span>}
          {saveError && <span className="auth-error" role="alert">{saveError}</span>}
        </div>

        <PlanetLearningPanel
          planet={selectedPlanet}
          experiment={experiment}
          mode={mode}
          onChangeMode={setMode}
        />

        <PlanetComparison
          planets={allPlanets}
          planetAId={comparePlanetAId}
          planetBId={comparePlanetBId}
          onChangePlanetA={setComparePlanetAId}
          onChangePlanetB={setComparePlanetBId}
          onSwapPlanets={handleSwapPlanets}
        />
      </div>

      {isCreatorOpen && (
        <PlanetCreatorPanel
          key={editingPlanet ? editingPlanet.id : 'new-custom-planet'}
          editingPlanet={editingPlanet}
          onClose={() => {
            setIsCreatorOpen(false);
            setEditingPlanet(null);
          }}
          onSavePlanet={handleSaveCustomPlanet}
        />
      )}
    </div>
  );
}
