import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Orbit } from 'lucide-react';
import { PLANETS_DATA } from '../data/planetsData';
import { fetchSpaceCatalog } from '../services/spaceCatalogService';
import { apiRequest } from '../services/apiClient';
import { useAuth } from '../context/AuthContext';
import { loadCustomPlanets, saveCustomPlanets } from '../data/customPlanetsStorage';
import {
  BASE_SIM_SECONDS_PER_REAL_SEC,
  cloneBodiesSnapshot,
  computeNBodyAccelerations,
  createBodyFromPlanet,
  createSolarSystemBodies,
  stepNBodySimulation,
} from '../simulation/nBodySimulation';
import { AU_IN_METERS } from '../simulation/orbitalMechanics';
import SimulationToolbar from '../components/SimulationToolbar';
import SolarSystemCanvas from '../components/SolarSystemCanvas';
import PlanetInformation from '../components/PlanetInformation';
import PlaygroundPlanetEditor from '../components/PlaygroundPlanetEditor';
import ExperimentChallenges from '../components/ExperimentChallenges';
import PlaygroundComparison from '../components/PlaygroundComparison';
import AddPlaygroundPlanetModal from '../components/AddPlaygroundPlanetModal';
import PlanetCreatorPanel from '../components/PlanetCreatorPanel';
import './SolarSystemPlayground.css';

function getInitialPlayState() {
  if (typeof window !== 'undefined' && window.matchMedia) {
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  return true;
}

export default function SolarSystemPlayground({
  onBackToHome,
  onBackToPlanetLab,
  embedded = false,
}) {
  const { user } = useAuth();
  const [initialBodies] = useState(() => createSolarSystemBodies(PLANETS_DATA));
  const [catalogPlanets, setCatalogPlanets] = useState([]);
  const [catalogStatus, setCatalogStatus] = useState('loading');
  const [catalogError, setCatalogError] = useState('');
  const [retryCatalog, setRetryCatalog] = useState(0);

  const bodiesRef = useRef(initialBodies);
  const elapsedSecondsRef = useRef(0);
  const drawCanvasRef = useRef(null);
  const lastUiSyncRef = useRef(0);

  const [uiSnapshot, setUiSnapshot] = useState(() => ({
    bodies: cloneBodiesSnapshot(initialBodies),
    elapsedSeconds: 0,
  }));
  const [savedSnapshot, setSavedSnapshot] = useState(() => ({
    bodies: cloneBodiesSnapshot(initialBodies),
    elapsedSeconds: 0,
  }));

  const [selectedBodyId, setSelectedBodyId] = useState('earth');
  const [isPlaying, setIsPlaying] = useState(getInitialPlayState);
  const [hasStarted, setHasStarted] = useState(getInitialPlayState);
  const [speedMultiplier, setSpeedMultiplier] = useState(1);
  const [editRevision, setEditRevision] = useState(0);
  const [activeExperimentId, setActiveExperimentId] = useState(null);

  const [savedCustomPlanets, setSavedCustomPlanets] = useState(() => loadCustomPlanets(user?.id));
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isCreatorOpen, setIsCreatorOpen] = useState(false);
  const [snapshotSaving, setSnapshotSaving] = useState(false);
  const [snapshotMessage, setSnapshotMessage] = useState('');
  const [snapshotError, setSnapshotError] = useState('');

  useEffect(() => {
    let active = true;
    setCatalogStatus('loading');
    fetchSpaceCatalog('planet').then((items) => {
      if (!active) return;
      if (!items.length) {
        setCatalogPlanets([]);
        setCatalogStatus('empty');
        return;
      }
      const bodies = createSolarSystemBodies(items);
      setCatalogPlanets(items);
      bodiesRef.current = bodies;
      elapsedSecondsRef.current = 0;
      setUiSnapshot({ bodies: cloneBodiesSnapshot(bodies), elapsedSeconds: 0 });
      setSavedSnapshot({ bodies: cloneBodiesSnapshot(bodies), elapsedSeconds: 0 });
      setSelectedBodyId('earth');
      setCatalogError('');
      setCatalogStatus('ready');
    }).catch((error) => {
      if (!active) return;
      setCatalogPlanets([]);
      setCatalogError(error.message || 'Could not load the active planet catalog.');
      setCatalogStatus('error');
    });
    return () => { active = false; };
  }, [retryCatalog]);

  const syncUiAndCanvas = useCallback((bumpRevision = false) => {
    setUiSnapshot({
      bodies: cloneBodiesSnapshot(bodiesRef.current),
      elapsedSeconds: elapsedSecondsRef.current,
    });
    if (bumpRevision) {
      setEditRevision((r) => r + 1);
    }
    drawCanvasRef.current?.();
  }, []);

  const registerDrawCallback = useCallback((fn) => {
    drawCanvasRef.current = fn;
  }, []);

  // Main requestAnimationFrame N-body physics + canvas render loop
  useEffect(() => {
    if (!isPlaying || catalogStatus !== 'ready') return undefined;

    let frameId = null;
    let lastTimestamp = null;

    const tick = (timestamp) => {
      if (lastTimestamp === null) {
        lastTimestamp = timestamp;
        lastUiSyncRef.current = timestamp;
      }

      const realDt = Math.min((timestamp - lastTimestamp) / 1000, 0.06);
      lastTimestamp = timestamp;

      const simDt = realDt * BASE_SIM_SECONDS_PER_REAL_SEC * speedMultiplier;
      bodiesRef.current = stepNBodySimulation(bodiesRef.current, simDt);
      elapsedSecondsRef.current += simDt;

      drawCanvasRef.current?.();

      // Throttle React state telemetry updates (~6-7 Hz) for smooth laptop performance
      if (timestamp - lastUiSyncRef.current >= 150) {
        lastUiSyncRef.current = timestamp;
        setUiSnapshot({
          bodies: cloneBodiesSnapshot(bodiesRef.current),
          elapsedSeconds: elapsedSecondsRef.current,
        });
      }

      frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);
    return () => {
      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
      }
    };
  }, [isPlaying, speedMultiplier, catalogStatus]);

  const handleTogglePlay = () => {
    setIsPlaying((prev) => {
      const next = !prev;
      if (next) setHasStarted(true);
      return next;
    });
    syncUiAndCanvas();
  };

  const handleResetToDefault = () => {
    const fresh = createSolarSystemBodies(catalogPlanets);
    bodiesRef.current = fresh;
    elapsedSecondsRef.current = 0;
    setSelectedBodyId('earth');
    setActiveExperimentId(null);
    syncUiAndCanvas(true);
  };

  const handleSaveSnapshot = async () => {
    if (snapshotSaving) return;
    const snapshot = {
      bodies: cloneBodiesSnapshot(bodiesRef.current),
      elapsedSeconds: elapsedSecondsRef.current,
    };
    setSnapshotSaving(true);
    setSnapshotMessage('');
    setSnapshotError('');
    try {
      await apiRequest('/api/kid/experiments', {
        method: 'POST',
        body: JSON.stringify({
          labName: 'Solar System Playground',
          activityTitle: 'Saved Solar System Playground',
          summary: `Saved a playground state after ${Math.round(snapshot.elapsedSeconds)} simulated seconds.`,
          status: 'saved',
          metrics: {
            elapsedSeconds: snapshot.elapsedSeconds,
            bodies: snapshot.bodies.map(({ id, name, massKg, radiusM, xM, yM, vxMs, vyMs }) => ({ id, name, massKg, radiusM, xM, yM, vxMs, vyMs })),
          },
        }),
      });
      setSavedSnapshot(snapshot);
      setSnapshotMessage('Playground experiment saved to your account.');
    } catch (error) {
      setSnapshotError(error.message || 'Could not save this playground experiment.');
    } finally {
      setSnapshotSaving(false);
    }
  };

  const handleResetToSavedSnapshot = () => {
    bodiesRef.current = cloneBodiesSnapshot(savedSnapshot.bodies);
    elapsedSecondsRef.current = savedSnapshot.elapsedSeconds;
    const stillExists = bodiesRef.current.some((b) => b.id === selectedBodyId);
    if (!stillExists) {
      setSelectedBodyId(bodiesRef.current[1]?.id || bodiesRef.current[0]?.id || 'sun');
    }
    setActiveExperimentId(null);
    syncUiAndCanvas(true);
  };

  const handleApplyBodyEdit = (bodyId, updates) => {
    const updated = bodiesRef.current.map((b) =>
      b.id === bodyId ? { ...b, ...updates } : b
    );
    const acc = computeNBodyAccelerations(updated);
    bodiesRef.current = updated.map((b, i) => ({
      ...b,
      axMs2: acc[i].axMs2,
      ayMs2: acc[i].ayMs2,
    }));
    syncUiAndCanvas(true);
  };

  const handleRemoveSelectedPlanet = () => {
    const target = bodiesRef.current.find((b) => b.id === selectedBodyId);
    if (!target || target.isStar || bodiesRef.current.length <= 1) return;

    const remaining = bodiesRef.current.filter((b) => b.id !== selectedBodyId);
    const acc = computeNBodyAccelerations(remaining);
    bodiesRef.current = remaining.map((b, i) => ({
      ...b,
      axMs2: acc[i].axMs2,
      ayMs2: acc[i].ayMs2,
    }));
    setSelectedBodyId(remaining[1]?.id || remaining[0]?.id || 'sun');
    syncUiAndCanvas(true);
  };

  const addPlanetBodyToSimulation = (planetObj) => {
    const existing = bodiesRef.current.some((b) => b.id === planetObj.id);
    if (existing) {
      setSelectedBodyId(planetObj.id);
      return;
    }

    const angleRad = ((bodiesRef.current.length * 53) % 360) * (Math.PI / 180);
    const newBody = createBodyFromPlanet(planetObj, angleRad);
    const nextBodies = [...bodiesRef.current, newBody];
    const acc = computeNBodyAccelerations(nextBodies);
    bodiesRef.current = nextBodies.map((b, i) => ({
      ...b,
      axMs2: acc[i].axMs2,
      ayMs2: acc[i].ayMs2,
    }));
    setSelectedBodyId(newBody.id);
    syncUiAndCanvas(true);
  };

  const handleAddExistingCustomPlanet = (planet) => {
    addPlanetBodyToSimulation(planet);
    setIsAddModalOpen(false);
  };

  const handleSaveNewCustomPlanet = (savedPlanet) => {
    const nextSaved = [...savedCustomPlanets, savedPlanet];
    setSavedCustomPlanets(nextSaved);
    saveCustomPlanets(nextSaved, user?.id);
    addPlanetBodyToSimulation(savedPlanet);
    setIsCreatorOpen(false);
  };

  const handleRunExperiment = (experimentId) => {
    if (experimentId === 'create-custom') {
      setActiveExperimentId('create-custom');
      setIsCreatorOpen(true);
      return;
    }

    // Start from clean default solar system so every guided experiment is clear and reproducible
    let bodies = createSolarSystemBodies(catalogPlanets);
    elapsedSecondsRef.current = 0;

    if (experimentId === 'heavy-earth') {
      bodies = bodies.map((b) =>
        b.id === 'earth' ? { ...b, massKg: b.massKg * 5000 } : b
      );
      setSelectedBodyId('earth');
    } else if (experimentId === 'mars-closer') {
      bodies = bodies.map((b) => {
        if (b.id !== 'mars') return b;
        const r = Math.hypot(b.xM, b.yM) || 1;
        const targetR = 0.7 * AU_IN_METERS;
        const ratio = targetR / r;
        const nx = b.xM * ratio;
        const ny = b.yM * ratio;
        return { ...b, xM: nx, yM: ny, trail: [{ xM: nx, yM: ny }] };
      });
      setSelectedBodyId('mars');
    } else if (experimentId === 'earth-speed' || experimentId === 'earth-speed-escape') {
      const factor = experimentId === 'earth-speed-escape' ? 1.45 : 1.35;
      bodies = bodies.map((b) =>
        b.id === 'earth'
          ? { ...b, vxMs: b.vxMs * factor, vyMs: b.vyMs * factor }
          : b
      );
      setSelectedBodyId('earth');
    } else if (experimentId === 'remove-jupiter') {
      bodies = bodies.filter((b) => b.id !== 'jupiter');
      setSelectedBodyId('earth');
    }

    const acc = computeNBodyAccelerations(bodies);
    bodiesRef.current = bodies.map((b, i) => ({
      ...b,
      axMs2: acc[i].axMs2,
      ayMs2: acc[i].ayMs2,
    }));
    setActiveExperimentId(experimentId.replace('-escape', ''));
    setIsPlaying(true);
    setHasStarted(true);
    syncUiAndCanvas(true);
  };

  const sunBody = uiSnapshot.bodies.find((b) => b.isStar);
  const selectedBody =
    uiSnapshot.bodies.find((b) => b.id === selectedBodyId) ||
    uiSnapshot.bodies[1] ||
    uiSnapshot.bodies[0];

  if (catalogStatus !== 'ready') {
    return (
      <div className={embedded ? '' : 'solar-playground-page'}>
        <div className={embedded ? '' : 'container'}>
          {catalogStatus === 'loading' ? <p role="status">Loading active planet catalog…</p> : (
            <div className="auth-error" role="alert">
              <p>{catalogStatus === 'empty' ? 'No active planets are available in the catalog.' : catalogError}</p>
              <button type="button" className="admin-btn-ghost" onClick={() => setRetryCatalog((value) => value + 1)}>Try again</button>
            </div>
          )}
          {!embedded && <button type="button" className="btn-back-home" onClick={onBackToHome}>Back to Home</button>}
        </div>
      </div>
    );
  }

  return (
    <div className={embedded ? '' : 'solar-playground-page'}>
      <div className={embedded ? '' : 'container'}>
        {!embedded && (
          <>
            <div className="playground-topbar">
              <div className="playground-nav-btns">
                <button
                  type="button"
                  className="btn-back-home"
                  onClick={onBackToHome}
                >
                  <ArrowLeft size={17} aria-hidden="true" />
                  <span>Back to Home</span>
                </button>

                <button
                  type="button"
                  className="btn-back-home"
                  onClick={onBackToPlanetLab}
                >
                  <ArrowLeft size={17} aria-hidden="true" />
                  <span>Back to Planet Lab</span>
                </button>
              </div>

              <div className="playground-badge">
                <Orbit size={15} aria-hidden="true" />
                <span>Solar System Playground • Mutual N-Body Gravity</span>
              </div>
            </div>

            <header className="playground-hero">
              <h1 className="playground-title">
                Solar System <span className="playground-title-accent">Playground</span>
              </h1>
              <p className="playground-tagline">
                Change the planets. Discover what happens!
              </p>
              <p className="playground-subtitle">
                Every body pulls on every other body using Newton’s Law of Universal Gravitation (Velocity Verlet integration in SI units).
              </p>
            </header>
          </>
        )}

        <SimulationToolbar
          bodies={uiSnapshot.bodies}
          selectedBodyId={selectedBody?.id || 'earth'}
          isPlaying={isPlaying}
          hasStarted={hasStarted}
          speedMultiplier={speedMultiplier}
          onTogglePlay={handleTogglePlay}
          onReset={handleResetToDefault}
          onChangeSpeed={setSpeedMultiplier}
          onOpenAddPlanet={() => setIsAddModalOpen(true)}
          onRemoveSelectedPlanet={handleRemoveSelectedPlanet}
          onSelectBody={(id) => setSelectedBodyId(id)}
        />

        <div className="playground-workspace">
          <SolarSystemCanvas
            bodiesRef={bodiesRef}
            bodiesList={uiSnapshot.bodies}
            selectedBodyId={selectedBody?.id || 'earth'}
            elapsedSeconds={uiSnapshot.elapsedSeconds}
            isPlaying={isPlaying}
            registerDrawCallback={registerDrawCallback}
            onSelectBody={(id) => setSelectedBodyId(id)}
          />

          <div className="playground-side-stack">
            <PlanetInformation body={selectedBody} sunBody={sunBody} />
            {selectedBody && (
              <PlaygroundPlanetEditor
                key={`${selectedBody.id}-${editRevision}`}
                body={selectedBody}
                onApplyBodyEdit={handleApplyBodyEdit}
              />
            )}
          </div>
        </div>

        <ExperimentChallenges
          activeExperimentId={activeExperimentId}
          onRunExperiment={handleRunExperiment}
          onResetSimulation={handleResetToDefault}
        />

        <PlaygroundComparison
          savedSnapshot={savedSnapshot}
          currentBodies={uiSnapshot.bodies}
          currentElapsedSeconds={uiSnapshot.elapsedSeconds}
          isSaving={snapshotSaving}
          onSaveSnapshot={handleSaveSnapshot}
          onResetToSnapshot={handleResetToSavedSnapshot}
        />
        {snapshotMessage && <p className="kid-feedback-confirm" role="status">{snapshotMessage}</p>}
        {snapshotError && <p className="auth-error" role="alert">{snapshotError}</p>}
      </div>

      {isAddModalOpen && (
        <AddPlaygroundPlanetModal
          savedCustomPlanets={savedCustomPlanets}
          activeBodyIds={uiSnapshot.bodies.map((b) => b.id)}
          onAddExistingPlanet={handleAddExistingCustomPlanet}
          onCreateNewPlanet={() => {
            setIsAddModalOpen(false);
            setIsCreatorOpen(true);
          }}
          onClose={() => setIsAddModalOpen(false)}
        />
      )}

      {isCreatorOpen && (
        <PlanetCreatorPanel
          key="playground-new-custom-planet"
          editingPlanet={null}
          onClose={() => setIsCreatorOpen(false)}
          onSavePlanet={handleSaveNewCustomPlanet}
        />
      )}
    </div>
  );
}
