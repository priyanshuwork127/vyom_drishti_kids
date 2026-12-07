import { useEffect, useState } from 'react';
import { ArrowLeft, Rocket, Satellite } from 'lucide-react';
import {
  fetchSatellites,
  getInitialSatellites,
} from '../services/satelliteService';
import useSatelliteSimulation from '../hooks/useSatelliteSimulation';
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
  const [selectedSatelliteId, setSelectedSatelliteId] = useState('iss');

  useEffect(() => {
    let isMounted = true;
    fetchSatellites().then((data) => {
      if (isMounted && Array.isArray(data) && data.length > 0) {
        setSatellites(data);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const selectedSatellite =
    satellites.find((sat) => sat.id === selectedSatelliteId) || satellites[0];

  const {
    isPlaying,
    togglePlay,
    speedMultiplier,
    setSpeedMultiplier,
    orbitState,
    history,
    resetSimulation,
  } = useSatelliteSimulation(selectedSatellite);

  const handleSelectSatellite = (satelliteId) => {
    const nextSatellite =
      satellites.find((sat) => sat.id === satelliteId) || satellites[0];
    setSelectedSatelliteId(satelliteId);
    resetSimulation(nextSatellite);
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

        <SatelliteSelector
          satellites={satellites}
          selectedSatelliteId={selectedSatellite.id}
          onSelectSatellite={handleSelectSatellite}
        />

        <div className="sat-lab-workspace">
          <EarthOrbitVisualizer
            satellite={selectedSatellite}
            orbitState={orbitState}
            isPlaying={isPlaying}
            onTogglePlay={togglePlay}
            speedMultiplier={speedMultiplier}
            onChangeSpeed={setSpeedMultiplier}
            onResetSimulation={() => resetSimulation(selectedSatellite)}
          />

          <SatelliteInfoPanel satellite={selectedSatellite} />
        </div>

        <SatelliteMovementChart
          satellite={selectedSatellite}
          history={history}
        />
      </div>
    </div>
  );
}
