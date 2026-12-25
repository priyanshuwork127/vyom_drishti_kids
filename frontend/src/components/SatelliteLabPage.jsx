import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, FolderOpen, Rocket, Satellite, Trash2 } from 'lucide-react';
import { EARTH_RADIUS_KM } from '../data/satellitesData';
import {
  fetchSatellites,
  getInitialSatellites,
} from '../services/satelliteService';
import {
  calculateCircularOrbitalPeriod,
  calculateCircularOrbitalSpeed,
} from '../simulation/orbitalMechanics';
import useSatelliteSimulation from '../hooks/useSatelliteSimulation';
import { apiRequest } from '../services/apiClient';
import SatelliteSelector from './SatelliteSelector';
import EarthOrbitVisualizer from './EarthOrbitVisualizer';
import SatelliteInfoPanel from './SatelliteInfoPanel';
import SatelliteMovementChart from './SatelliteMovementChart';
import './SatelliteLabPage.css';

const EARTH_MASS_KG = 5.9722e24;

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
  const [showSavedDrawer, setShowSavedDrawer] = useState(false);

  useEffect(() => {
    let isMounted = true;
    fetchSatellites()
      .then((data) => {
        if (!isMounted) return;
        setSatellites(data);
        setSelectedSatelliteId(
          data.find((satellite) => satellite.id === 'iss')?.id || data[0]?.id || ''
        );
        setCatalogStatus(data.length ? 'ready' : 'empty');
      })
      .catch((requestError) => {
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
      setSavedConfigurations(
        (data.items || []).filter(
          (item) => item.labName === 'Satellite Lab' && item.status === 'saved'
        )
      );
    } catch (error) {
      setSaveError(error.message || 'Could not load your saved satellite configurations.');
      setSavedConfigurations([]);
    } finally {
      setSavedLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSavedConfigurations();
  }, [loadSavedConfigurations]);

  const selectedSatellite =
    satellites.find((sat) => sat.id === selectedSatelliteId) ||
    satellites[0] ||
    getInitialSatellites()[0];

  // Recalculate real orbital period, orbital speed, and visual orbit size when altitude changes
  const orbitRadiusM = (EARTH_RADIUS_KM + Number(altitudeKm)) * 1000;
  const orbitalSpeedKms = useMemo(
    () => calculateCircularOrbitalSpeed(orbitRadiusM, EARTH_MASS_KG) / 1000,
    [orbitRadiusM]
  );
  const recalculatedPeriodMin = useMemo(
    () => Number((calculateCircularOrbitalPeriod(orbitRadiusM, EARTH_MASS_KG) / 60).toFixed(1)),
    [orbitRadiusM]
  );

  const simulationSatellite = useMemo(() => {
    const ratio = Math.min(1, Math.max(0, (altitudeKm - 100) / (40000 - 100)));
    const visualRadiusX = Math.round(92 + Math.sqrt(ratio) * 68);
    const visualRadiusY = Math.round(visualRadiusX * 0.84);
    const baseRate = Math.max(1.8, recalculatedPeriodMin / 42);

    return {
      ...selectedSatellite,
      metrics: {
        ...selectedSatellite.metrics,
        altitudeKm,
        orbitalPeriodMin: recalculatedPeriodMin,
      },
      simulation: {
        ...selectedSatellite.simulation,
        visualOrbitRadiusX: visualRadiusX,
        visualOrbitRadiusY: visualRadiusY,
        baseSimMinutesPerSec: baseRate,
      },
    };
  }, [selectedSatellite, altitudeKm, recalculatedPeriodMin]);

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
              <p>
                {catalogStatus === 'empty'
                  ? 'No active satellites are saved in the space catalog yet.'
                  : catalogError}
              </p>
              <button
                type="button"
                className="sat-hdr-btn"
                onClick={() => setRetryCount((count) => count + 1)}
              >
                Try again
              </button>
            </div>
          )}
          <button type="button" className="sat-hdr-btn" onClick={onBackToHome}>
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  const handleSelectSatellite = (satelliteId) => {
    const nextSatellite =
      satellites.find((sat) => sat.id === satelliteId) || satellites[0];
    setSelectedSatelliteId(satelliteId);
    setAltitudeKm(Number(nextSatellite.metrics?.altitudeKm) || 400);
    setSaveMessage('');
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
          activityTitle: `${selectedSatellite.name} (${altitudeKm.toLocaleString()} km)`,
          summary: `Saved satellite simulation configuration for ${selectedSatellite.name} at ${altitudeKm.toLocaleString()} km.`,
          status: 'saved',
          metrics: {
            satelliteId: simulationSatellite.id,
            altitudeKm,
            configuration: simulationSatellite,
            orbitState,
          },
        }),
      });
      await loadSavedConfigurations();
      setSaveMessage('Saved to your account!');
    } catch (error) {
      setSaveError(error.message || 'Could not save this satellite configuration.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleLoadSaved = (item) => {
    const satId = item.metrics?.satelliteId || item.metrics?.configuration?.id;
    const alt =
      item.metrics?.altitudeKm || item.metrics?.configuration?.metrics?.altitudeKm;
    if (satId) setSelectedSatelliteId(satId);
    if (alt) setAltitudeKm(Number(alt));
    setShowSavedDrawer(false);
    setSaveMessage(`Loaded "${item.activityTitle}"`);
  };

  const handleDeleteSaved = async (id) => {
    try {
      await apiRequest(`/api/kid/experiments/${id}`, { method: 'DELETE' });
      setSavedConfigurations((prev) => prev.filter((item) => item._id !== id));
    } catch (error) {
      setSaveError(error.message || 'Could not delete saved configuration.');
    }
  };

  return (
    <div className="satellite-lab-page">
      <div className="container">
        {/* Compact Header */}
        <header className="sat-lab-header">
          <div className="sat-lab-header-left">
            <button type="button" className="sat-hdr-btn" onClick={onBackToHome}>
              <ArrowLeft size={16} aria-hidden="true" />
              <span>Back to Home</span>
            </button>

            <div className="sat-lab-icon-badge" aria-hidden="true">
              <Satellite size={22} color="#38bdf8" />
            </div>

            <div>
              <h1 className="sat-lab-title">
                Satellite <span className="sat-lab-title-accent">Lab</span>
              </h1>
              <p className="sat-lab-subtitle">
                Explore real and virtual satellites, change their orbits, and see how they work!
              </p>
            </div>
          </div>

          <div className="sat-lab-topbar-right">
            <button
              type="button"
              className="sat-hdr-btn"
              onClick={() => setShowSavedDrawer((v) => !v)}
            >
              <FolderOpen size={15} aria-hidden="true" />
              <span>Saved ({savedConfigurations.length})</span>
            </button>

            <button
              type="button"
              className="sat-hdr-btn"
              onClick={onOpenRocketBuilder}
            >
              <Rocket size={15} aria-hidden="true" />
              <span>Rocket Builder</span>
            </button>

            <button
              type="button"
              className="sat-hdr-btn is-accent"
              onClick={onOpenRocketLaunch}
            >
              <Rocket size={15} aria-hidden="true" />
              <span>Launch Simulator</span>
            </button>
          </div>
        </header>

        {saveError && (
          <div className="auth-error" role="alert" style={{ marginBottom: '0.65rem' }}>
            {saveError}
          </div>
        )}

        {/* Collapsible Saved Configurations Drawer */}
        {showSavedDrawer && (
          <section className="sat-saved-drawer" aria-label="Saved satellite configurations">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ fontSize: '0.96rem' }}>
                Your Saved Satellite Configurations ({savedConfigurations.length})
              </strong>
              <button
                type="button"
                className="sat-hdr-btn"
                onClick={() => setShowSavedDrawer(false)}
              >
                Close
              </button>
            </div>
            {savedLoading ? (
              <p role="status" style={{ margin: '0.5rem 0 0', color: '#aab9d0' }}>
                Loading saved configurations…
              </p>
            ) : savedConfigurations.length === 0 ? (
              <p style={{ margin: '0.5rem 0 0', color: '#aab9d0', fontSize: '0.86rem' }}>
                No satellite configurations saved yet. Adjust an orbit and click &ldquo;Save Satellite Configuration&rdquo;!
              </p>
            ) : (
              <div className="sat-saved-list">
                {savedConfigurations.map((item) => (
                  <div key={item._id} className="sat-saved-chip">
                    <span style={{ fontSize: '0.84rem', fontWeight: 700 }}>
                      {item.activityTitle}
                    </span>
                    <button
                      type="button"
                      className="sat-speed-pill is-active"
                      onClick={() => handleLoadSaved(item)}
                    >
                      Load
                    </button>
                    <button
                      type="button"
                      className="sat-speed-pill"
                      onClick={() => handleDeleteSaved(item._id)}
                      aria-label={`Delete ${item.activityTitle}`}
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* 4 Satellite Selection Cards in One Row */}
        <SatelliteSelector
          satellites={satellites}
          selectedSatelliteId={selectedSatellite.id}
          onSelectSatellite={handleSelectSatellite}
        />

        {/* 2-Column Main Workspace: 52% Earth Simulation | 48% Controls & Info */}
        <div className="sat-lab-workspace">
          <EarthOrbitVisualizer
            satellite={simulationSatellite}
            orbitState={orbitState}
            isPlaying={isPlaying}
            onTogglePlay={togglePlay}
            speedMultiplier={speedMultiplier}
            onChangeSpeed={setSpeedMultiplier}
            onResetSimulation={() => resetSimulation(simulationSatellite)}
            showControls={false}
          />

          <SatelliteInfoPanel
            satellite={simulationSatellite}
            altitudeKm={altitudeKm}
            onChangeAltitude={setAltitudeKm}
            orbitalSpeedKms={orbitalSpeedKms}
            isPlaying={isPlaying}
            onTogglePlay={togglePlay}
            speedMultiplier={speedMultiplier}
            onChangeSpeed={setSpeedMultiplier}
            onResetSimulation={() => resetSimulation(simulationSatellite)}
            onSaveConfiguration={handleSaveConfiguration}
            isSaving={isSaving}
            saveMessage={saveMessage}
          />
        </div>

        {/* Full-Width Orbit Telemetry */}
        <SatelliteMovementChart
          satellite={simulationSatellite}
          history={history}
        />
      </div>
    </div>
  );
}
