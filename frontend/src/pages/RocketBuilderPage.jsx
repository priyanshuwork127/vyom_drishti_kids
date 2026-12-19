import { useState } from 'react';
import { ArrowLeft, Rocket } from 'lucide-react';
import {
  DEFAULT_ROCKET_CONFIG,
  ROCKET_ENGINE_TYPES,
} from '../data/rocketsData';
import {
  createSavedRocketRecord,
  loadSavedRockets,
  saveRocketsList,
} from '../data/rocketsStorage';
import { evaluateRocketPerformance } from '../simulation/rocketPhysics';
import RocketPreview from '../components/RocketPreview';
import RocketConfigForm from '../components/RocketConfigForm';
import RocketPerformancePanel from '../components/RocketPerformancePanel';
import SavedRocketsPanel from '../components/SavedRocketsPanel';
import './RocketBuilderPage.css';

export default function RocketBuilderPage({ onBackToHome, onBackToSatelliteLab, onOpenRocketLaunch }) {
  const [config, setConfig] = useState({ ...DEFAULT_ROCKET_CONFIG });
  const [savedRockets, setSavedRockets] = useState(loadSavedRockets);
  const [editingRocketId, setEditingRocketId] = useState(null);
  const [feedbackMessage, setFeedbackMessage] = useState('');

  const performance = evaluateRocketPerformance(config);

  const handleChangeField = (field, value) => {
    setConfig((prev) => ({
      ...prev,
      [field]: value,
    }));
    setFeedbackMessage('');
  };

  const handleSelectEngine = (engineTypeId) => {
    const engine = ROCKET_ENGINE_TYPES.find((e) => e.id === engineTypeId);
    setConfig((prev) => ({
      ...prev,
      engineTypeId,
      engineThrustKn: engine ? engine.defaultThrustKn : prev.engineThrustKn,
    }));
    setFeedbackMessage('');
  };

  const handleApplyPreset = (presetConfig) => {
    setConfig({ ...presetConfig });
    setEditingRocketId(null);
    setFeedbackMessage(`Loaded "${presetConfig.name}" preset!`);
  };

  const handleResetConfigurator = () => {
    setConfig({ ...DEFAULT_ROCKET_CONFIG });
    setEditingRocketId(null);
    setFeedbackMessage('Configurator reset to default design.');
  };

  const handleSaveCurrent = () => {
    if (!performance.validation.isValid) return;

    if (editingRocketId) {
      const updatedRecord = createSavedRocketRecord(config, editingRocketId);
      const nextList = savedRockets.map((item) =>
        item.id === editingRocketId ? updatedRecord : item
      );
      setSavedRockets(nextList);
      saveRocketsList(nextList);
      setFeedbackMessage(`Updated "${updatedRecord.config.name}" in your hangar!`);
      return;
    }

    const newRecord = createSavedRocketRecord(config);
    const nextList = [newRecord, ...savedRockets];
    setSavedRockets(nextList);
    saveRocketsList(nextList);
    setEditingRocketId(newRecord.id);
    setFeedbackMessage(`Saved "${newRecord.config.name}" to your hangar!`);
  };

  const handleSaveAsNew = () => {
    if (!performance.validation.isValid) return;

    const newRecord = createSavedRocketRecord(config);
    const nextList = [newRecord, ...savedRockets];
    setSavedRockets(nextList);
    saveRocketsList(nextList);
    setEditingRocketId(newRecord.id);
    setFeedbackMessage(`Saved a new copy "${newRecord.config.name}"!`);
  };

  const handleLoadRocket = (record) => {
    setConfig({ ...record.config });
    setEditingRocketId(record.id);
    setFeedbackMessage(`Loaded "${record.config.name}" for editing.`);
  };

  const handleDeleteRocket = (rocketId) => {
    const target = savedRockets.find((r) => r.id === rocketId);
    const nextList = savedRockets.filter((r) => r.id !== rocketId);
    setSavedRockets(nextList);
    saveRocketsList(nextList);

    if (editingRocketId === rocketId) {
      setEditingRocketId(null);
    }
    if (target) {
      setFeedbackMessage(`Deleted "${target.config.name}" from your hangar.`);
    }
  };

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
        />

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

