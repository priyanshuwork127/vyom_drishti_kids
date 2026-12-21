import { useEffect, useState } from 'react';
import { ArrowLeft, Rocket } from 'lucide-react';
import {
  DEFAULT_ROCKET_CONFIG,
  ROCKET_COLORS,
  ROCKET_PRESETS,
} from '../data/rocketsData';
import {
  normalizeRocketConfig,
} from '../data/rocketsStorage';
import { DEFAULT_ROCKET_CATALOG, evaluateRocketPerformance } from '../simulation/rocketPhysics';
import { fetchSpaceCatalog } from '../services/spaceCatalogService';
import { apiRequest } from '../services/apiClient';
import RocketPreview from '../components/RocketPreview';
import RocketConfigForm from '../components/RocketConfigForm';
import RocketPerformancePanel from '../components/RocketPerformancePanel';
import SavedRocketsPanel from '../components/SavedRocketsPanel';
import './RocketBuilderPage.css';

const INITIAL_CATALOG = { ...DEFAULT_ROCKET_CATALOG, presets: ROCKET_PRESETS, colors: ROCKET_COLORS };

function fitConfigToCatalog(config, catalog) {
  const body = catalog.bodies.find((item) => item.id === config.bodyTypeId) || catalog.bodies[0];
  const engine = catalog.engines.find((item) => item.id === config.engineTypeId) || catalog.engines[0];
  const fuel = catalog.fuelTypes.find((item) => item.id === config.fuelTypeId) || catalog.fuelTypes[0];
  return {
    ...config,
    bodyTypeId: body.id,
    engineTypeId: engine.id,
    fuelTypeId: fuel.id,
    engineThrustKn: Math.max(engine.minThrustKn, Math.min(engine.maxThrustKn, Number(config.engineThrustKn) || engine.defaultThrustKn)),
    fuelCapacityKg: Math.min(body.maxFuelCapacityKg, Number(config.fuelCapacityKg) || 5000),
    payloadMassKg: Math.min(body.maxPayloadKg, Number(config.payloadMassKg) || 0),
  };
}

export default function RocketBuilderPage({ onBackToHome, onBackToSatelliteLab, onOpenRocketLaunch }) {
  const [config, setConfig] = useState({ ...DEFAULT_ROCKET_CONFIG });
  const [catalog, setCatalog] = useState(INITIAL_CATALOG);
  const [catalogStatus, setCatalogStatus] = useState('loading');
  const [catalogError, setCatalogError] = useState('');
  const [retryCount, setRetryCount] = useState(0);
  const [savedRockets, setSavedRockets] = useState([]);
  const [editingRocketId, setEditingRocketId] = useState(null);
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [savedRocketsLoading, setSavedRocketsLoading] = useState(true);
  const [saveError, setSaveError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const performance = evaluateRocketPerformance(config, catalog);

  useEffect(() => {
    let active = true;
    setCatalogStatus('loading');
    Promise.all([
      fetchSpaceCatalog('rocket-body'),
      fetchSpaceCatalog('rocket-engine'),
      fetchSpaceCatalog('rocket-fuel'),
      fetchSpaceCatalog('rocket-preset'),
      fetchSpaceCatalog('rocket-color'),
    ]).then(([bodies, engines, fuelTypes, presets, colors]) => {
      if (!active) return;
      if (!bodies.length || !engines.length || !fuelTypes.length || !presets.length || !colors.length) {
        setCatalogError('One or more active rocket catalogs are empty. Ask an Admin to import or activate the built-in defaults.');
        setCatalogStatus('empty');
        return;
      }
      const nextCatalog = { bodies, engines, fuelTypes, presets, colors };
      setCatalog(nextCatalog);
      setConfig((current) => fitConfigToCatalog(current, nextCatalog));
      setCatalogError('');
      setCatalogStatus('ready');
    }).catch((requestError) => {
      if (!active) return;
      setCatalogError(requestError.message || 'Could not load rocket catalogs.');
      setCatalogStatus('error');
    });
    return () => { active = false; };
  }, [retryCount]);

  useEffect(() => {
    let active = true;
    setSavedRocketsLoading(true);
    apiRequest('/api/kid/experiments').then((data) => {
      if (!active) return;
      const records = (data.items || [])
        .filter((item) => item.labName === 'Rocket Builder' && item.status === 'saved' && item.metrics?.config)
        .map((item) => ({ id: item._id, updatedAt: item.updatedAt || item.createdAt, config: normalizeRocketConfig(item.metrics.config) }));
      setSavedRockets(records);
      setSavedRocketsLoading(false);
    }).catch((error) => {
      if (!active) return;
      setSaveError(error.message || 'Could not load your saved rockets.');
      setSavedRockets([]);
      setSavedRocketsLoading(false);
    });
    return () => { active = false; };
  }, []);

  const handleChangeField = (field, value) => {
    setConfig((prev) => ({
      ...prev,
      [field]: value,
    }));
    setFeedbackMessage('');
  };

  const handleSelectEngine = (engineTypeId) => {
    const engine = catalog.engines.find((e) => e.id === engineTypeId);
    setConfig((prev) => ({
      ...prev,
      engineTypeId,
      engineThrustKn: engine ? engine.defaultThrustKn : prev.engineThrustKn,
    }));
    setFeedbackMessage('');
  };

  const handleApplyPreset = (presetConfig) => {
    setConfig(fitConfigToCatalog({ ...presetConfig }, catalog));
    setEditingRocketId(null);
    setFeedbackMessage(`Loaded "${presetConfig.name}" preset!`);
  };

  const handleResetConfigurator = () => {
    setConfig(fitConfigToCatalog({ ...DEFAULT_ROCKET_CONFIG }, catalog));
    setEditingRocketId(null);
    setFeedbackMessage('Configurator reset to default design.');
  };

  const handleSaveCurrent = async (saveAsNew = false) => {
    if (!performance.validation.isValid) return;
    setIsSaving(true);
    setSaveError('');
    try {
      const payload = {
        labName: 'Rocket Builder',
        activityTitle: config.name,
        summary: `Saved rocket configuration: ${config.name}.`,
        status: 'saved',
        metrics: { config },
      };
      const data = editingRocketId && !saveAsNew
        ? await apiRequest(`/api/kid/experiments/${editingRocketId}`, { method: 'PATCH', body: JSON.stringify(payload) })
        : await apiRequest('/api/kid/experiments', { method: 'POST', body: JSON.stringify(payload) });
      const record = { id: data.item._id, updatedAt: data.item.updatedAt || data.item.createdAt, config: normalizeRocketConfig(data.item.metrics.config) };
      setSavedRockets((previous) => [record, ...previous.filter((item) => item.id !== record.id)]);
      setEditingRocketId(record.id);
      setFeedbackMessage(`Saved "${record.config.name}" to your hangar!`);
    } catch (error) {
      setSaveError(error.message || 'Could not save this rocket configuration.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveAsNew = async () => {
    if (!performance.validation.isValid) return;
    await handleSaveCurrent(true);
  };

  const handleLoadRocket = (record) => {
    setConfig({ ...record.config });
    setEditingRocketId(record.id);
    setFeedbackMessage(`Loaded "${record.config.name}" for editing.`);
  };

  const handleDeleteRocket = async (rocketId) => {
    const target = savedRockets.find((r) => r.id === rocketId);
    setSaveError('');
    try {
      await apiRequest(`/api/kid/experiments/${rocketId}`, { method: 'DELETE' });
      setSavedRockets((previous) => previous.filter((item) => item.id !== rocketId));
    } catch (error) {
      setSaveError(error.message || 'Could not remove saved rocket.');
      return;
    }

    if (editingRocketId === rocketId) {
      setEditingRocketId(null);
    }
    if (target) {
      setFeedbackMessage(`Deleted "${target.config.name}" from your hangar.`);
    }
  };

  if (catalogStatus !== 'ready') {
    return (
      <div className="rocket-builder-page">
        <div className="container">
          {catalogStatus === 'loading' ? <p role="status">Loading rocket catalogs…</p> : (
            <div className="auth-error" role="alert">
              <p>{catalogError}</p>
              <button type="button" className="admin-btn-ghost" onClick={() => setRetryCount((count) => count + 1)}>Try again</button>
            </div>
          )}
          <button type="button" className="btn-back-home" onClick={onBackToHome}>Back to Home</button>
        </div>
      </div>
    );
  }

  return (
    <div className="rocket-builder-page">
      <div className="container">
        <div className="rocket-builder-topbar">
          <div className="rocket-nav-btns">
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
              onClick={onBackToSatelliteLab}
            >
              <ArrowLeft size={17} aria-hidden="true" />
              <span>Back to Satellite Lab</span>
            </button>

            <button
              type="button"
              className="btn-back-home"
              onClick={onOpenRocketLaunch}
            >
              <Rocket size={17} aria-hidden="true" />
              <span>Launch Simulator</span>
            </button>
          </div>

          <div className="rocket-builder-badge">
            <Rocket size={15} aria-hidden="true" />
            <span>Satellite Lab • Rocket Builder</span>
          </div>
        </div>

        <header className="rocket-builder-hero">
          <h1 className="rocket-builder-title">
            Build Your Own <span className="rocket-builder-title-accent">Rocket</span>
          </h1>
          <p className="rocket-builder-subtitle">
            Design a rocket and prepare it for launch!
          </p>
        </header>

        <div className="rocket-builder-workspace">
          <RocketPreview config={config} performance={performance} />

          <RocketConfigForm
            config={config}
            performance={performance}
            onChangeField={handleChangeField}
            onSelectEngine={handleSelectEngine}
            onApplyPreset={handleApplyPreset}
            onResetConfig={handleResetConfigurator}
            bodyTypes={catalog.bodies}
            engineTypes={catalog.engines}
            fuelTypes={catalog.fuelTypes}
            colors={catalog.colors}
            presets={catalog.presets}
          />
        </div>

        <RocketPerformancePanel performance={performance} />

        <SavedRocketsPanel
          savedRockets={savedRockets}
          editingRocketId={editingRocketId}
          isConfigValid={performance.validation.isValid}
          feedbackMessage={feedbackMessage}
          onSaveCurrent={handleSaveCurrent}
          onSaveAsNew={handleSaveAsNew}
          onLoadRocket={handleLoadRocket}
          onDeleteRocket={handleDeleteRocket}
          onResetConfigurator={handleResetConfigurator}
          catalog={catalog}
        />
        {savedRocketsLoading && <p role="status">Loading your saved rocket configurations…</p>}
        {saveError && <p className="auth-error" role="alert">{saveError}</p>}
        {isSaving && <p role="status">Saving rocket configuration…</p>}

        <div className="rocket-launch-simulator">
          <button
            type="button"
            className="btn-launch-simulator"
            onClick={onOpenRocketLaunch}
          >
            Launch Simulator
          </button>
        </div>
      </div>
    </div>
  );
}

