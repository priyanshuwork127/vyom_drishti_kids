import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Rocket, Satellite } from 'lucide-react';
import {
  fetchSatellites,
  getInitialSatellites,
} from '../services/satelliteService';
import useSatelliteSimulation from '../hooks/useSatelliteSimulation';
import { apiRequest } from '../services/apiClient';
import SatelliteSelector from './SatelliteSelector';
import EarthOrbitVisualizer from './EarthOrbitVisualizer';
import SatelliteInfoPanel from './SatelliteInfoPanel';
import SatelliteMovementChart from './SatelliteMovementChart';
import './SatelliteLabPage.css';

export default function SatelliteLabPage({
  onBackToHome,
  onOpenRocketBuilder,
  onOpenRocketLaunch,
}) {
  const [satellites, setSatellites] = useState(getInitialSatellites);
  const [catalogStatus, setCatalogStatus] = useState('loading');
  const [catalogError, setCatalogError] = useState('');
  const [selectedSatelliteId, setSelectedSatelliteId] = useState('iss');
  const [retryCount, setRetryCount] = useState(0);
  const [altitudeKm, setAltitudeKm] = useState(408);
  const [saveMessage, setSaveMessage] = useState('');
  const [saveError, setSaveError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [savedConfigurations, setSavedConfigurations] = useState([]);
  const [savedLoading, setSavedLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    fetchSatellites().then((data) => {
      if (!isMounted) return;
      setSatellites(data);
      setSelectedSatelliteId(data.find((satellite) => satellite.id === 'iss')?.id || data[0]?.id || '');
      setCatalogStatus(data.length ? 'ready' : 'empty');
    }).catch((requestError) => {
      if (!isMounted) return;
      setSatellites([]);
      setCatalogError(requestError.message || 'Could not load the satellite catalog.');
      setCatalogStatus('error');
    });
    return () => {
      isMounted = false;
    };
  }, [retryCount]);

  const loadSavedConfigurations = useCallback(async () => {
    setSavedLoading(true);
    try {
      const data = await apiRequest('/api/kid/experiments');
      setSavedConfigurations((data.items || []).filter((item) => item.labName === 'Satellite Lab' && item.status === 'saved'));
    } catch (error) {
      setSaveError(error.message || 'Could not load your saved satellite configurations.');
      setSavedConfigurations([]);
    } finally {
      setSavedLoading(false);
    }
  }, []);

  useEffect(() => { loadSavedConfigurations(); }, [loadSavedConfigurations]);

  const selectedSatellite =
    satellites.find((sat) => sat.id === selectedSatelliteId) || satellites[0] || getInitialSatellites()[0];

  const simulationSatellite = useMemo(() => ({
    ...selectedSatellite,
    metrics: { ...selectedSatellite.metrics, altitudeKm },
  }), [selectedSatellite, altitudeKm]);

  const {
    isPlaying,
    togglePlay,
    speedMultiplier,
    setSpeedMultiplier,
    orbitState,
    history,
    resetSimulation,
  } = useSatelliteSimulation(simulationSatellite);

  useEffect(() => {
    setAltitudeKm(Number(selectedSatellite.metrics?.altitudeKm) || 400);
  }, [selectedSatellite]);

  useEffect(() => {
    resetSimulation(simulationSatellite);
  }, [resetSimulation, simulationSatellite]);

  if (catalogStatus !== 'ready') {
    return (
      <div className="satellite-lab-page">
        <div className="container">
          {catalogStatus === 'loading' ? (
            <p role="status">Loading satellite catalog…</p>
          ) : (
            <div className="auth-error" role="alert">
              <p>{catalogStatus === 'empty' ? 'No active satellites are saved in the space catalog yet.' : catalogError}</p>
              <button type="button" className="admin-btn-ghost" onClick={() => setRetryCount((count) => count + 1)}>Try again</button>
            </div>
          )}
          <button type="button" className="btn-back-home" onClick={onBackToHome}>Back to Home</button>
        </div>
      </div>
    );
  }

  const handleSelectSatellite = (satelliteId) => {
    const nextSatellite =
      satellites.find((sat) => sat.id === satelliteId) || satellites[0];
    setSelectedSatelliteId(satelliteId);
    setAltitudeKm(Number(nextSatellite.metrics?.altitudeKm) || 400);
    resetSimulation(nextSatellite);
  };

  const handleSaveConfiguration = async () => {
    setIsSaving(true);
    setSaveMessage('');
    setSaveError('');
    try {
      await apiRequest('/api/kid/experiments', {
        method: 'POST',
        body: JSON.stringify({
          labName: 'Satellite Lab',
          activityTitle: `${selectedSatellite.name} satellite configuration`,
          summary: `Saved satellite simulation configuration for ${selectedSatellite.name}.`,
          status: 'saved',
          metrics: { satelliteId: simulationSatellite.id, configuration: simulationSatellite, orbitState },
        }),
      });
      await loadSavedConfigurations();
      setSaveMessage('Satellite configuration saved to your account.');
    } catch (error) {
      setSaveError(error.message || 'Could not save this satellite configuration.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="satellite-lab-page">
      <div className="container">
        <div className="sat-lab-topbar">
          <button
            type="button"
            className="btn-back-home"
            onClick={onBackToHome}
          >
            <ArrowLeft size={18} aria-hidden="true" />
            <span>Back to Home</span>
          </button>

          <div className="sat-lab-topbar-right">
            <button
              type="button"
              className="btn-open-rocket-builder"
              onClick={onOpenRocketBuilder}
            >
              <Rocket size={15} aria-hidden="true" />
              <span>Rocket Builder</span>
            </button>

            <button
              type="button"
              className="btn-open-rocket-launch"
              onClick={onOpenRocketLaunch}
            >
              <Rocket size={15} aria-hidden="true" />
              <span>Launch Simulator</span>
            </button>

            <div className="sat-lab-badge">
              <Satellite size={15} aria-hidden="true" />
              <span>Satellite Lab • Simulated Orbits</span>
            </div>
          </div>
        </div>

        <header className="sat-lab-hero">
          <h1 className="sat-lab-title">
            <span className="sat-lab-title-accent">Satellite Lab</span>
          </h1>
          <p className="sat-lab-subtitle">
            Watch space explorers travel around Earth!
          </p>
        </header>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
          <button type="button" className="admin-btn-primary" disabled={isSaving} onClick={handleSaveConfiguration}>
            {isSaving ? 'Saving…' : 'Save Satellite Configuration'}
          </button>
          {saveMessage && <span role="status">{saveMessage}</span>}
          {saveError && <span className="auth-error" role="alert">{saveError}</span>}
        </div>
        <section className="kid-card" aria-label="Saved satellite configurations">
          <h2 className="kid-card-title">Your Saved Configurations</h2>
          {savedLoading ? <p role="status">Loading saved configurations…</p> : savedConfigurations.length === 0 ? (
            <p>No satellite configurations saved yet.</p>
          ) : savedConfigurations.map((item) => (
            <div key={item._id} style={{ marginBottom: '0.6rem' }}>
              <strong>{item.activityTitle}</strong>
              <p style={{ color: 'var(--text-secondary)', margin: '0.2rem 0' }}>{item.summary}</p>
              <small>{new Date(item.createdAt).toLocaleDateString()}</small>
            </div>
          ))}
        </section>

        <SatelliteSelector
          satellites={satellites}
          selectedSatelliteId={selectedSatellite.id}
          onSelectSatellite={handleSelectSatellite}
        />

        <section className="kid-card" style={{ margin: '1rem 0' }} aria-label="Temporary satellite configuration">
          <h2 className="kid-card-title">Test a Temporary Configuration</h2>
          <label htmlFor="satellite-altitude-config">
            Orbit altitude: {Number(altitudeKm).toLocaleString()} km
          </label>
          <input
            id="satellite-altitude-config"
            type="range"
            min="100"
            max="40000"
            step="100"
            value={altitudeKm}
            onChange={(event) => setAltitudeKm(Number(event.target.value))}
          />
          <p>Changes affect only this simulation. Save the configuration above to keep a copy in your account.</p>
        </section>

        <div className="sat-lab-workspace">
          <EarthOrbitVisualizer
            satellite={simulationSatellite}
            orbitState={orbitState}
            isPlaying={isPlaying}
            onTogglePlay={togglePlay}
            speedMultiplier={speedMultiplier}
            onChangeSpeed={setSpeedMultiplier}
            onResetSimulation={() => resetSimulation(simulationSatellite)}
          />

          <SatelliteInfoPanel satellite={simulationSatellite} />
        </div>

        <SatelliteMovementChart
          satellite={simulationSatellite}
          history={history}
        />
      </div>
    </div>
  );
}
