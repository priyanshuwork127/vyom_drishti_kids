import { useCallback, useEffect, useRef, useState } from 'react';
import {
  appendHistoryPoint,
  computeOrbitState,
  createInitialHistory,
} from '../utils/orbitalSimulation';

function getDefaultPlayState() {
  if (typeof window !== 'undefined' && window.matchMedia) {
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  return true;
}

export default function useSatelliteSimulation(selectedSatellite) {
  const [isPlaying, setIsPlaying] = useState(getDefaultPlayState);
  const [speedMultiplier, setSpeedMultiplier] = useState(1);
  const [simTimeMinutes, setSimTimeMinutes] = useState(0);
  const [history, setHistory] = useState(() => createInitialHistory(selectedSatellite));

  const simTimeRef = useRef(0);
  const lastSampleClockRef = useRef(0);

  const resetSimulation = useCallback(
    (satellite = selectedSatellite) => {
      simTimeRef.current = 0;
      lastSampleClockRef.current = 0;
      setSimTimeMinutes(0);
      setHistory(createInitialHistory(satellite));
    },
    [selectedSatellite]
  );

  // Smooth orbital simulation loop
  useEffect(() => {
    if (!isPlaying) return undefined;

    let frameId = null;
    let lastTimestamp = null;

    const tick = (timestamp) => {
      if (lastTimestamp === null) {
        lastTimestamp = timestamp;
        lastSampleClockRef.current = timestamp;
      }

      const deltaSeconds = Math.min((timestamp - lastTimestamp) / 1000, 0.1);
      lastTimestamp = timestamp;

      const simIncrement =
        selectedSatellite.simulation.baseSimMinutesPerSec *
        speedMultiplier *
        deltaSeconds;

      simTimeRef.current += simIncrement;
      setSimTimeMinutes(simTimeRef.current);

      if (timestamp - lastSampleClockRef.current >= 450) {
        lastSampleClockRef.current = timestamp;
        const sampledTime = simTimeRef.current;
        setHistory((prev) =>
          appendHistoryPoint(prev, selectedSatellite, sampledTime)
        );
      }

      frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);
    return () => {
      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
      }
    };
  }, [isPlaying, speedMultiplier, selectedSatellite]);

  const orbitState = computeOrbitState(selectedSatellite, simTimeMinutes);

  return {
    isPlaying,
    togglePlay: () => setIsPlaying((prev) => !prev),
    speedMultiplier,
    setSpeedMultiplier,
    orbitState,
    history,
    resetSimulation,
  };
}
