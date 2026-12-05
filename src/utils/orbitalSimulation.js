import { EARTH_RADIUS_KM } from '../data/satellitesData';

export const ORBIT_CANVAS_SIZE = 400;
export const ORBIT_CENTER = ORBIT_CANVAS_SIZE / 2;
export const EARTH_VISUAL_RADIUS = 56;
export const MAX_HISTORY_POINTS = 36;

/**
 * Deterministic orbital state calculator.
 * Uses a consistent circular/slightly-elliptical angular model based on elapsed simulation time.
 */
export function computeOrbitState(satellite, simTimeMinutes) {
  const { metrics, simulation } = satellite;
  const periodMin = metrics.orbitalPeriodMin;

  const phaseTurns = simTimeMinutes / periodMin;
  const angleRad = phaseTurns * 2 * Math.PI;
  const normalizedDeg = ((phaseTurns * 360) % 360 + 360) % 360;

  // Deterministic gentle elliptical altitude model around mean altitude
  const altitudeKm = Number(
    (metrics.altitudeKm + metrics.altitudeVariationKm * Math.cos(angleRad)).toFixed(1)
  );
  const distanceFromCenterKm = Number((EARTH_RADIUS_KM + altitudeKm).toFixed(1));

  // Position on tilted visual orbital ellipse
  const localX = simulation.visualOrbitRadiusX * Math.cos(angleRad);
  const localY = simulation.visualOrbitRadiusY * Math.sin(angleRad);
  const tiltRad = (simulation.orbitTiltDeg * Math.PI) / 180;

  const x = ORBIT_CENTER + localX * Math.cos(tiltRad) - localY * Math.sin(tiltRad);
  const y = ORBIT_CENTER + localX * Math.sin(tiltRad) + localY * Math.cos(tiltRad);

  return {
    simTimeMinutes,
    angleRad,
    angleDeg: Math.round(normalizedDeg),
    altitudeKm,
    distanceFromCenterKm,
    orbitsCompleted: Math.floor(phaseTurns),
    x,
    y,
  };
}

export function createInitialHistory(satellite) {
  const initialState = computeOrbitState(satellite, 0);
  return [
    {
      timeMin: 0,
      label: '0.0m',
      altitudeKm: initialState.altitudeKm,
      distanceFromCenterKm: initialState.distanceFromCenterKm,
    },
  ];
}

export function appendHistoryPoint(history, satellite, simTimeMinutes) {
  const state = computeOrbitState(satellite, simTimeMinutes);
  const nextPoint = {
    timeMin: Number(simTimeMinutes.toFixed(1)),
    label: `${simTimeMinutes.toFixed(1)}m`,
    altitudeKm: state.altitudeKm,
    distanceFromCenterKm: state.distanceFromCenterKm,
  };

  const nextHistory = [...history, nextPoint];
  if (nextHistory.length > MAX_HISTORY_POINTS) {
    return nextHistory.slice(nextHistory.length - MAX_HISTORY_POINTS);
  }
  return nextHistory;
}
