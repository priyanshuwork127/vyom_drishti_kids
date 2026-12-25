import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Bookmark, FolderOpen, Rocket, Trash2 } from 'lucide-react';
import {
  DEFAULT_ASSEMBLY_STATE,
  EMPTY_ASSEMBLY_STATE,
  assemblyToRocketConfig,
  findPartById,
  rocketConfigToAssembly,
  validatePartPlacement,
} from '../data/rocketPartsData';
import { normalizeRocketConfig } from '../data/rocketsStorage';
import {
  DEFAULT_ROCKET_CATALOG,
  evaluateRocketPerformance,
  MIN_FUEL_FRACTION,
  MIN_SAFE_LIFTOFF_TWR,
} from '../simulation/rocketPhysics';
import { ROCKET_COLORS, ROCKET_PRESETS } from '../data/rocketsData';
import { fetchSpaceCatalog } from '../services/spaceCatalogService';
import { apiRequest } from '../services/apiClient';
import PartsLibraryPanel from '../components/rocket-builder/PartsLibraryPanel';
import RocketBuildZone from '../components/rocket-builder/RocketBuildZone';
import MyRocketPanel from '../components/rocket-builder/MyRocketPanel';
import './RocketBuilderPage.css';

const INITIAL_CATALOG = { ...DEFAULT_ROCKET_CATALOG, presets: ROCKET_PRESETS, colors: ROCKET_COLORS };

export default function RocketBuilderPage({
  onBackToHome,
  onBackToSatelliteLab,
  onOpenRocketLaunch,
}) {
  const [catalog, setCatalog] = useState(INITIAL_CATALOG);
  const [catalogStatus, setCatalogStatus] = useState('loading');
  const [catalogError, setCatalogError] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  // Structured assembly state + Undo/Redo history
  const [assembly, setAssembly] = useState(DEFAULT_ASSEMBLY_STATE);
  const [undoStack, setUndoStack] = useState([]);
  const [redoStack, setRedoStack] = useState([]);

  const [activeCategory, setActiveCategory] = useState('all');
  const [draggedPart, setDraggedPart] = useState(null);
  const [lastPlacedSlot, setLastPlacedSlot] = useState(null);
  const [placementWarning, setPlacementWarning] = useState('');

  // Saved hangar rockets
  const [savedRockets, setSavedRockets] = useState([]);
  const [showSavedDrawer, setShowSavedDrawer] = useState(false);
  const [editingRocketId, setEditingRocketId] = useState(null);
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [saveError, setSaveError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let active = true;
    setCatalogStatus('loading');
    Promise.all([
      fetchSpaceCatalog('rocket-body'),
      fetchSpaceCatalog('rocket-engine'),
      fetchSpaceCatalog('rocket-fuel'),
      fetchSpaceCatalog('rocket-preset'),
      fetchSpaceCatalog('rocket-color'),
    ])
      .then(([bodies, engines, fuelTypes, presets, colors]) => {
        if (!active) return;
        if (
          !bodies.length ||
          !engines.length ||
          !fuelTypes.length ||
          !presets.length ||
          !colors.length
        ) {
          setCatalogError(
            'One or more active rocket catalogs are empty. Ask an Admin to activate the built-in defaults.'
          );
          setCatalogStatus('empty');
          return;
        }
        setCatalog({ bodies, engines, fuelTypes, presets, colors });
        setCatalogError('');
        setCatalogStatus('ready');
      })
      .catch((requestError) => {
        if (!active) return;
        setCatalogError(requestError.message || 'Could not load rocket catalogs.');
        setCatalogStatus('error');
      });
    return () => {
      active = false;
    };
  }, [retryCount]);

  useEffect(() => {
    let active = true;
    apiRequest('/api/kid/experiments')
      .then((data) => {
        if (!active) return;
        const records = (data.items || [])
          .filter(
            (item) =>
              item.labName === 'Rocket Builder' &&
              item.status === 'saved' &&
              item.metrics?.config
          )
          .map((item) => ({
            id: item._id,
            updatedAt: item.updatedAt || item.createdAt,
            config: normalizeRocketConfig(item.metrics.config),
          }));
        setSavedRockets(records);
      })
      .catch((error) => {
        if (!active) return;
        setSaveError(error.message || 'Could not load your saved rockets.');
      });
    return () => {
      active = false;
    };
  }, []);

  const commitAssembly = (nextAssembly, placedSlot = null) => {
    setUndoStack((prev) => [...prev.slice(-19), assembly]);
    setRedoStack([]);
    setAssembly(nextAssembly);
    setPlacementWarning('');
    if (placedSlot) {
      setLastPlacedSlot(placedSlot);
      window.setTimeout(() => setLastPlacedSlot(null), 320);
    }
  };

  const handlePlacePart = (part, targetSlot = null) => {
    const check = validatePartPlacement(assembly, part, targetSlot);
    if (!check.allowed) {
      setPlacementWarning(check.reason);
      return;
    }

    const slotField = `${part.slot}Id`;
    const next = { ...assembly, [slotField]: part.id };
    commitAssembly(next, part.slot);
  };

  const handleDropPartOnSlot = (partId, targetSlot = null) => {
    const part = findPartById(partId);
    if (!part) return;
    handlePlacePart(part, targetSlot);
  };

  const handleRemoveSlot = (slot) => {
    const slotField = `${slot}Id`;
    const next = { ...assembly, [slotField]: null };
    commitAssembly(next);
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const previous = undoStack[undoStack.length - 1];
    setRedoStack((prev) => [...prev, assembly]);
    setUndoStack((prev) => prev.slice(0, -1));
    setAssembly(previous);
    setPlacementWarning('');
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setUndoStack((prev) => [...prev, assembly]);
    setRedoStack((prev) => prev.slice(0, -1));
    setAssembly(next);
    setPlacementWarning('');
  };

  const handleResetAssembly = () => {
    commitAssembly(DEFAULT_ASSEMBLY_STATE);
    setEditingRocketId(null);
    setFeedbackMessage('Reset to starter rocket assembly.');
  };

  const handleClearRocket = () => {
    commitAssembly({ ...EMPTY_ASSEMBLY_STATE, name: assembly.name, color: assembly.color });
  };

  // Convert visual assembly into real rocketPhysics.js evaluation
  const derivedConfig = useMemo(() => assemblyToRocketConfig(assembly), [assembly]);
  const rawPerformance = useMemo(
    () => evaluateRocketPerformance(derivedConfig, catalog),
    [derivedConfig, catalog]
  );

  // Add extra mass from nose, boosters, and fins into displayed Dry/Total mass & TWR
  const performance = useMemo(() => {
    const noseMass = findPartById(assembly.noseId)?.massKg || 0;
    const boosterMass = findPartById(assembly.boosterId)?.massKg || 0;
    const finsMass = findPartById(assembly.finsId)?.massKg || 0;
    const extraDry = noseMass + boosterMass + finsMass;

    const dryMassKg = rawPerformance.metrics.dryMassKg + extraDry;
    const fuelMassKg = assembly.fuelTankId ? rawPerformance.metrics.fuelMassKg : 0;
    const payloadMassKg = assembly.payloadId ? rawPerformance.metrics.payloadMassKg : 0;
    const totalMassKg = dryMassKg + fuelMassKg + payloadMassKg;
    const totalThrustN = assembly.engineId ? rawPerformance.metrics.totalThrustN : 0;
    const weightN = totalMassKg * 9.80665;
    const twr = weightN > 0 ? totalThrustN / weightN : 0;
    const fuelFraction = totalMassKg > 0 ? fuelMassKg / totalMassKg : 0;

    return {
      ...rawPerformance,
      metrics: {
        ...rawPerformance.metrics,
        dryMassKg,
        fuelMassKg,
        payloadMassKg,
        totalMassKg,
        engineThrustKn: assembly.engineId ? rawPerformance.metrics.engineThrustKn : 0,
        totalThrustN,
        twr,
        fuelFraction,
      },
    };
  }, [rawPerformance, assembly]);

  const bodyPart = findPartById(assembly.bodyId);
  const hasNose = Boolean(assembly.noseId);
  const hasBody = Boolean(assembly.bodyId);
  const hasEngine = Boolean(assembly.engineId);
  const hasFuel = Boolean(assembly.fuelTankId);
  const payloadWithinLimit =
    !bodyPart || performance.metrics.payloadMassKg <= bodyPart.maxPayloadKg;
  const hasFuelFraction = performance.metrics.fuelFraction >= MIN_FUEL_FRACTION;
  const hasSafeTwr = performance.metrics.twr >= MIN_SAFE_LIFTOFF_TWR;

  const readinessChecks = [
    { id: 'nose', label: 'Nose cone added', passed: hasNose },
    { id: 'body', label: 'Main body complete', passed: hasBody },
    { id: 'engine', label: 'Engine attached', passed: hasEngine },
    {
      id: 'fuel',
      label: hasFuel ? 'Fuel tank installed (≥20% mass)' : 'Fuel tank installed',
      passed: hasFuel && hasFuelFraction,
    },
    {
      id: 'payload',
      label: `Payload within limit (≤ ${(bodyPart?.maxPayloadKg || 10000).toLocaleString()} kg)`,
      passed: payloadWithinLimit,
    },
    {
      id: 'twr',
      label: `Thrust-to-Weight Ratio ≥ ${MIN_SAFE_LIFTOFF_TWR}`,
      passed: hasSafeTwr,
    },
  ];

  const allStructurePresent = hasNose && hasBody && hasEngine && hasFuel;
  const allChecksPassed = readinessChecks.every((c) => c.passed);
  const readinessStatus = !allStructurePresent
    ? {
        level: 'incomplete',
        label: 'Incomplete',
        canLaunch: false,
        reason: 'Attach a Nose Cone, Body, Fuel Tank, and Engine first.',
      }
    : allChecksPassed
      ? { level: 'ready', label: 'Ready!', canLaunch: true, reason: '' }
      : {
          level: 'warning',
          label: 'Warning',
          canLaunch: false,
          reason: 'Fix the highlighted payload, fuel, or TWR warning before launch.',
        };

  const handleSaveRocket = async () => {
    setIsSaving(true);
    setSaveError('');
    try {
      const payload = {
        labName: 'Rocket Builder',
        activityTitle: derivedConfig.name,
        summary: `Saved visual rocket assembly: ${derivedConfig.name}.`,
        status: 'saved',
        metrics: { config: derivedConfig },
      };
      const data = editingRocketId
        ? await apiRequest(`/api/kid/experiments/${editingRocketId}`, {
            method: 'PATCH',
            body: JSON.stringify(payload),
          })
        : await apiRequest('/api/kid/experiments', {
            method: 'POST',
            body: JSON.stringify(payload),
          });

      const record = {
        id: data.item._id,
        updatedAt: data.item.updatedAt || data.item.createdAt,
        config: normalizeRocketConfig(data.item.metrics.config),
      };
      setSavedRockets((prev) => [record, ...prev.filter((item) => item.id !== record.id)]);
      setEditingRocketId(record.id);
      setFeedbackMessage(`Saved "${record.config.name}" to your hangar!`);
    } catch (error) {
      setSaveError(error.message || 'Could not save this rocket.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleLoadRocket = (record) => {
    const nextAssembly = rocketConfigToAssembly(record.config);
    commitAssembly(nextAssembly);
    setEditingRocketId(record.id);
    setShowSavedDrawer(false);
    setFeedbackMessage(`Loaded "${record.config.name}" onto the Build Zone!`);
  };

  const handleDeleteRocket = async (rocketId) => {
    try {
      await apiRequest(`/api/kid/experiments/${rocketId}`, { method: 'DELETE' });
      setSavedRockets((prev) => prev.filter((r) => r.id !== rocketId));
      if (editingRocketId === rocketId) setEditingRocketId(null);
    } catch (error) {
      setSaveError(error.message || 'Could not delete rocket.');
    }
  };

  if (catalogStatus !== 'ready') {
    return (
      <div className="rb-page">
        {catalogStatus === 'loading' ? (
          <p role="status">Loading rocket workshop…</p>
        ) : (
          <div className="auth-error" role="alert">
            <p>{catalogError}</p>
            <button type="button" className="rb-hdr-btn" onClick={() => setRetryCount((c) => c + 1)}>
              Try again
            </button>
          </div>
        )}
        <button type="button" className="rb-hdr-btn" onClick={onBackToHome}>
          Back to Home
        </button>
      </div>
    );
  }

  return (
    <div className="rb-page">
      {/* Compact Header */}
      <header className="rb-header">
        <div className="rb-header-left">
          <div className="rb-title-icon" aria-hidden="true">
            <Rocket size={24} color="#c084fc" />
          </div>
          <div>
            <h1 className="rb-title">Rocket Builder</h1>
            <p className="rb-subtitle">
              Drag, drop and build your own rocket for a space mission!
            </p>
          </div>
        </div>

        <div className="rb-header-actions">
          <button type="button" className="rb-hdr-btn" onClick={onBackToSatelliteLab}>
            <ArrowLeft size={15} aria-hidden="true" />
            <span>Satellite Lab</span>
          </button>

          <button
            type="button"
            className="rb-hdr-btn"
            onClick={() => setShowSavedDrawer((v) => !v)}
          >
            <FolderOpen size={15} aria-hidden="true" />
            <span>Hangar ({savedRockets.length})</span>
          </button>

          <button
            type="button"
            className="rb-hdr-btn"
            disabled={isSaving}
            onClick={handleSaveRocket}
          >
            <Bookmark size={15} aria-hidden="true" />
            <span>{isSaving ? 'Saving…' : 'Save Rocket'}</span>
          </button>

          <button
            type="button"
            className="rb-hdr-btn is-primary"
            disabled={!readinessStatus.canLaunch}
            onClick={onOpenRocketLaunch}
          >
            <Rocket size={15} aria-hidden="true" />
            <span>Launch Simulator</span>
          </button>
        </div>
      </header>

      {feedbackMessage && (
        <div
          style={{
            marginBottom: '0.5rem',
            padding: '0.42rem 0.85rem',
            borderRadius: 10,
            background: 'rgba(77, 225, 210, 0.14)',
            border: '1px solid rgba(77, 225, 210, 0.42)',
            color: '#99f6e4',
            fontSize: '0.84rem',
            fontWeight: 700,
          }}
          role="status"
        >
          {feedbackMessage}
        </div>
      )}
      {saveError && <p className="auth-error" role="alert">{saveError}</p>}

      {/* Saved Rockets Hangar Drawer */}
      {showSavedDrawer && (
        <div className="rb-panel" style={{ marginBottom: '0.7rem' }}>
          <div className="rb-panel-head">
            <h2 className="rb-panel-title">Your Saved Rockets ({savedRockets.length})</h2>
            <button type="button" className="rb-tool-btn" onClick={() => setShowSavedDrawer(false)}>
              ✕
            </button>
          </div>
          {savedRockets.length === 0 ? (
            <p style={{ margin: 0, color: '#aab9d0', fontSize: '0.86rem' }}>
              No saved rockets yet. Assemble a rocket and click &ldquo;Save Rocket&rdquo;!
            </p>
          ) : (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem' }}>
              {savedRockets.map((rec) => (
                <div
                  key={rec.id}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.55rem',
                    padding: '0.42rem 0.72rem',
                    borderRadius: 12,
                    background: 'rgba(9,15,38,0.75)',
                    border: '1px solid rgba(120,101,248,0.35)',
                  }}
                >
                  <span
                    style={{
                      width: 12,
                      height: 12,
                      borderRadius: '50%',
                      background: rec.config.color,
                    }}
                  />
                  <strong style={{ fontSize: '0.86rem' }}>{rec.config.name}</strong>
                  <button
                    type="button"
                    className="rb-cat-tab is-active"
                    onClick={() => handleLoadRocket(rec)}
                  >
                    Load
                  </button>
                  <button
                    type="button"
                    className="rb-tool-btn is-danger"
                    onClick={() => handleDeleteRocket(rec.id)}
                    aria-label={`Delete ${rec.config.name}`}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 3-Column Visual Drag-and-Drop Workspace: LEFT 25% | CENTER 43% | RIGHT 32% */}
      <div className="rb-workspace">
        <PartsLibraryPanel
          activeCategory={activeCategory}
          onChangeCategory={setActiveCategory}
          assembly={assembly}
          onDragStartPart={setDraggedPart}
          onQuickPlacePart={(part) => handlePlacePart(part, null)}
        />

        <RocketBuildZone
          assembly={assembly}
          draggedPart={draggedPart}
          lastPlacedSlot={lastPlacedSlot}
          placementWarning={placementWarning}
          canUndo={undoStack.length > 0}
          canRedo={redoStack.length > 0}
          onUndo={handleUndo}
          onRedo={handleRedo}
          onResetAssembly={handleResetAssembly}
          onClearRocket={handleClearRocket}
          onDropPartOnSlot={handleDropPartOnSlot}
          onRemoveSlot={handleRemoveSlot}
          onChangeStages={(stages) => commitAssembly({ ...assembly, stages })}
        />

        <MyRocketPanel
          assembly={assembly}
          performance={performance}
          checks={readinessChecks}
          readinessStatus={readinessStatus}
          onRename={(name) => setAssembly((prev) => ({ ...prev, name }))}
          onChangeColor={(color) => commitAssembly({ ...assembly, color })}
          onOpenRocketLaunch={onOpenRocketLaunch}
        />
      </div>
    </div>
  );
}
