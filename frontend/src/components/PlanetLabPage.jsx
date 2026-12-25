import { useCallback, useEffect, useState } from 'react';
import {
  Apple,
  FlaskConical,
  Globe,
  Lightbulb,
  Orbit,
  Plus,
  Scale,
  Sparkles,
} from 'lucide-react';
import { PLANETS_DATA } from '../data/planetsData';
import { loadCustomPlanets, saveCustomPlanets } from '../data/customPlanetsStorage';
import { fetchSpaceCatalog } from '../services/spaceCatalogService';
import { apiRequest } from '../services/apiClient';
import { useAuth } from '../context/AuthContext';
import {
  createInitialSimulationState,
  evaluatePlanetExperiment,
  formatDurationFromSeconds,
  getDefaultExperimentParams,
  getVelocitySliderBounds,
  stepPlanetSimulation,
} from '../simulation/planetSimulation';
import { REFERENCE_PERSON_MASS_KG } from '../simulation/gravity';
import PlanetCreatorPanel from './PlanetCreatorPanel';
import PlanetOrbitCanvas from './PlanetOrbitCanvas';
import PlanetControls from './PlanetControls';
import PlanetLearningPanel from './PlanetLearningPanel';
import PlanetComparison from './PlanetComparison';
import {
  GravityLabView,
  OrbitExperimentView,
  WeightExplorerView,
} from './PlanetLabExperiments';
import './PlanetLabPage.css';
import './PlanetLabSinglePage.css';

const EXPERIMENT_TABS = [
  { id: 'orbit-simulator', label: 'Orbit Simulator', icon: Sparkles, color: '#fb923c' },
  { id: 'gravity-lab', label: 'Gravity Lab', icon: Apple, color: '#fb7185' },
  { id: 'compare-planets', label: 'Compare Planets', icon: Globe, color: '#38bdf8' },
  { id: 'orbit-experiment', label: 'Orbit Experiment', icon: Orbit, color: '#c084fc' },
  { id: 'weight-explorer', label: 'Weight Explorer', icon: Scale, color: '#ffc857' },
  { id: 'learn-physics', label: 'Learn Physics', icon: Lightbulb, color: '#fde047' },
];

function getInitialPlayState() {
  if (typeof window !== 'undefined' && window.matchMedia) {
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  return true;
}

export default function PlanetLabPage({ onBackToHome }) {
  const { user } = useAuth();
  const [customPlanets, setCustomPlanets] = useState(() => loadCustomPlanets(user?.id));
  const [planets, setPlanets] = useState(PLANETS_DATA);
  const [catalogStatus, setCatalogStatus] = useState('loading');
  const [catalogError, setCatalogError] = useState('');
  const [selectedPlanetId, setSelectedPlanetId] = useState('earth');
  const [activeExperiment, setActiveExperiment] = useState('orbit-simulator');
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
      if (lastTimestamp === null) lastTimestamp = timestamp;
      const deltaSeconds = Math.min((timestamp - lastTimestamp) / 1000, 0.08);
      lastTimestamp = timestamp;
      setSimState((prev) =>
        stepPlanetSimulation(prev, params, deltaSeconds, speedMultiplier)
      );
      frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);
    return () => {
      if (frameId !== null) window.cancelAnimationFrame(frameId);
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

  const handleSwapPlanets = () => {
    setComparePlanetAId(comparePlanetBId);
    setComparePlanetBId(comparePlanetAId);
  };

  const experiment = evaluatePlanetExperiment(selectedPlanet, params);

  const handleSaveExperiment = async () => {
    setIsSaving(true);
    setSaveMessage('');
    setSaveError('');
    const summary = `Completed a Planet Lab simulation for ${selectedPlanet.name} (${activeExperiment}).`;
    const metrics = { planetId: selectedPlanet.id, params, result: experiment.modifiedOrbit };
    try {
      const { item: attempt } = await apiRequest('/api/kid/experiments', {
        method: 'POST',
        body: JSON.stringify({
          labName: 'Planet Lab',
          activityTitle: `${selectedPlanet.name} — ${activeExperiment}`,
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
      setSaveMessage('Completed Planet Lab activity saved to your account!');
    } catch (error) {
      setSaveError(error.message || 'Could not save this experiment.');
    } finally {
      setIsSaving(false);
    }
  };

  const whatsHappeningText =
    experiment.modifiedOrbit.trajectoryType === 'escape'
      ? `${selectedPlanet.name} is moving too fast for the Sun’s gravity to hold it, so it flies out on an escape path!`
      : experiment.modifiedOrbit.trajectoryType === 'circular'
        ? `${selectedPlanet.name} stays in a steady orbit because the Sun’s gravity pulls it inward while its forward speed keeps it moving around.`
        : `${selectedPlanet.name} travels in an elliptical (oval) orbit—speeding up when closer to the Sun and slowing down when farther away!`;

  if (catalogStatus !== 'ready') {
    return (
      <div className="plab-page">
        <div className="plab-container">
          {catalogStatus === 'loading' ? (
            <p role="status" style={{ color: '#bae6fd' }}>Loading planet catalog…</p>
          ) : (
            <div className="auth-error" role="alert">
              <p>
                {catalogStatus === 'empty'
                  ? 'No active planets are saved in the space catalog yet.'
                  : catalogError}
              </p>
              <button type="button" className="plab-ghost-btn" onClick={loadPlanets}>
                Try again
              </button>
            </div>
          )}
          <button type="button" className="plab-ghost-btn" onClick={onBackToHome}>
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="plab-page">
      <div className="plab-container">
        {/* Page Heading matching reference */}
        <header className="plab-header">
          <div className="plab-header-left">
            <div className="plab-flask-badge" aria-hidden="true">
              <FlaskConical size={28} color="#c084fc" />
            </div>
            <div>
              <div className="plab-title-row">
                <h1 className="plab-title">Planet Lab</h1>
                <span className="plab-pill-badge">Virtual Space Laboratory</span>
              </div>
              <p className="plab-subtitle">
                Explore planets, change their properties and see what happens in real time!
              </p>
            </div>
          </div>

          <div className="plab-header-actions">
            <button
              type="button"
              className="plab-action-btn"
              disabled={isSaving}
              onClick={handleSaveExperiment}
            >
              {isSaving ? 'Saving…' : 'Save Experiment'}
            </button>
            <button
              type="button"
              className="plab-ghost-btn"
              onClick={() => {
                setEditingPlanet(null);
                setIsCreatorOpen(true);
              }}
            >
              <Plus size={15} aria-hidden="true" />
              <span>Create Planet</span>
            </button>
          </div>
        </header>

        {saveMessage && (
          <div className="plab-inline-toast" role="status">{saveMessage}</div>
        )}
        {saveError && (
          <div className="auth-error" role="alert">{saveError}</div>
        )}

        {/* 6 Prominent Horizontal Experiment Navigation Buttons */}
        <nav
          className="plab-tabs-grid"
          role="tablist"
          aria-label="Planet Lab experiments"
        >
          {EXPERIMENT_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeExperiment === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`plab-tab-btn ${isActive ? 'is-active' : ''}`}
                onClick={() => setActiveExperiment(tab.id)}
              >
                <span className="plab-tab-icon">
                  <Icon size={20} color={isActive ? '#ffffff' : tab.color} aria-hidden="true" />
                </span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* SINGLE-PAGE ACTIVE EXPERIMENT WORKSPACE */}
        {activeExperiment === 'orbit-simulator' && (
          <div className="plab-workspace-enter">
            <div className="plab-sim-grid">
              <div className="plab-panel-card plab-orbit-shell">
                <div className="plab-panel-head">
                  <div>
                    <h2 className="plab-panel-title">
                      <Orbit size={18} color="#ffc857" aria-hidden="true" />
                      <span>Orbit Simulator</span>
                    </h2>
                  </div>
                  <select
                    className="plab-planet-select"
                    value={selectedPlanet.id}
                    onChange={(e) => handleSelectPlanet(e.target.value)}
                    aria-label="Select planet for Orbit Simulator"
                  >
                    {allPlanets.map((planet) => (
                      <option key={planet.id} value={planet.id}>
                        {planet.name}
                      </option>
                    ))}
                  </select>
                </div>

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
              </div>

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

            {/* 3 Compact Bottom Result Cards matching reference */}
            <div className="plab-bottom-cards">
              <article className="plab-mini-card">
                <h3 className="plab-mini-title">
                  <Apple size={17} color="#fb7185" aria-hidden="true" />
                  <span>Surface Gravity &amp; Weight</span>
                </h3>
                <div className="plab-metrics-pair">
                  <div className="plab-metric-tile">
                    <span className="plab-metric-label">Surface Gravity (g)</span>
                    <span className="plab-metric-val">
                      {experiment.modifiedGravity.gravityMs2.toFixed(2)} m/s²
                    </span>
                    <span className="plab-metric-sub">
                      ({experiment.modifiedGravity.earthRelativeG.toFixed(2)}× Earth)
                    </span>
                  </div>
                  <div className="plab-metric-tile">
                    <span className="plab-metric-label">
                      Weight of {REFERENCE_PERSON_MASS_KG} kg
                    </span>
                    <span className="plab-metric-val">
                      {experiment.modifiedGravity.weightNewtons.toFixed(1)} N
                    </span>
                    <span className="plab-metric-sub">
                      (Feels like {experiment.modifiedGravity.earthEquivalentFeelKg.toFixed(1)} kg)
                    </span>
                  </div>
                </div>
              </article>

              <article className="plab-mini-card">
                <h3 className="plab-mini-title">
                  <Orbit size={17} color="#38bdf8" aria-hidden="true" />
                  <span>Orbital Information</span>
                </h3>
                <div className="plab-metrics-pair">
                  <div className="plab-metric-tile">
                    <span className="plab-metric-label">Circular Orbit Speed</span>
                    <span className="plab-metric-val">
                      {(experiment.modifiedOrbit.circularSpeedMs / 1000).toFixed(2)} km/s
                    </span>
                  </div>
                  <div className="plab-metric-tile">
                    <span className="plab-metric-label">Orbital Period</span>
                    <span className="plab-metric-val" style={{ fontSize: '0.96rem' }}>
                      {formatDurationFromSeconds(experiment.modifiedOrbit.circularPeriodSeconds)}
                    </span>
                  </div>
                </div>
              </article>

              <article className="plab-mini-card">
                <h3 className="plab-mini-title">
                  <Lightbulb size={17} color="#ffc857" aria-hidden="true" />
                  <span>What’s Happening?</span>
                </h3>
                <p style={{ margin: 0, color: '#cbd5e1', fontSize: '0.86rem', lineHeight: 1.55 }}>
                  {whatsHappeningText}
                </p>
              </article>
            </div>
          </div>
        )}

        {activeExperiment === 'gravity-lab' && (
          <GravityLabView
            planets={allPlanets}
            selectedPlanet={selectedPlanet}
            params={params}
            experiment={experiment}
            onSelectPlanet={handleSelectPlanet}
            onUpdateParam={handleUpdateParam}
            onResetToOriginal={handleResetToOriginal}
          />
        )}

        {activeExperiment === 'compare-planets' && (
          <div className="plab-workspace-enter">
            <PlanetComparison
              planets={allPlanets}
              planetAId={comparePlanetAId}
              planetBId={comparePlanetBId}
              onChangePlanetA={setComparePlanetAId}
              onChangePlanetB={setComparePlanetBId}
              onSwapPlanets={handleSwapPlanets}
            />
          </div>
        )}

        {activeExperiment === 'orbit-experiment' && (
          <OrbitExperimentView
            planets={allPlanets}
            selectedPlanet={selectedPlanet}
            params={params}
            experiment={experiment}
            simState={simState}
            isPlaying={isPlaying}
            onTogglePlay={() => setIsPlaying((prev) => !prev)}
            onResetOrbit={handleResetOrbit}
            speedMultiplier={speedMultiplier}
            onChangeSpeed={setSpeedMultiplier}
            onSelectPlanet={handleSelectPlanet}
            onUpdateParam={handleUpdateParam}
            onMatchCircularVelocity={handleMatchCircularVelocity}
          />
        )}

        {activeExperiment === 'weight-explorer' && (
          <WeightExplorerView
            planets={allPlanets}
            selectedPlanet={selectedPlanet}
            experiment={experiment}
            onSelectPlanet={handleSelectPlanet}
          />
        )}

        {activeExperiment === 'learn-physics' && (
          <div className="plab-workspace-enter">
            <PlanetLearningPanel
              planet={selectedPlanet}
              experiment={experiment}
              mode={mode}
              onChangeMode={setMode}
            />
          </div>
        )}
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
