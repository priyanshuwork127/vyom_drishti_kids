import { evaluateGravityExperiment, REFERENCE_PERSON_MASS_KG } from './gravity.js';
import {
  analyzeOrbitExperiment,
  AU_IN_METERS,
  calculateCircularOrbitalPeriod,
  calculateCircularOrbitalSpeed,
  DAYS_PER_YEAR,
  MU_SUN,
  SECONDS_PER_DAY,
} from './orbitalMechanics.js';

const REAL_SECONDS_PER_REF_ORBIT = 12;
const VERLET_SUBSTEPS = 28;
const MAX_TRAIL_POINTS = 110;

export function getDefaultExperimentParams(planet) {
  const massKg = planet.metrics.massKg;
  const radiusM = (planet.metrics.diameterKm * 1000) / 2;
  const distanceM = planet.metrics.distanceMillionKm * 1e9;
  const velocityMs = Number.isFinite(planet.metrics.initialVelocityMs)
    ? planet.metrics.initialVelocityMs
    : calculateCircularOrbitalSpeed(distanceM);

  return {
    massKg,
    radiusM,
    distanceM,
    velocityMs,
  };
}

export function getVelocitySliderBounds(distanceM, currentVelocityMs = null) {
  const circularSpeedMs = calculateCircularOrbitalSpeed(distanceM);
  let minMs = Math.round(circularSpeedMs * 0.45);
  let maxMs = Math.round(circularSpeedMs * 1.55);

  if (Number.isFinite(currentVelocityMs) && currentVelocityMs > 0) {
    minMs = Math.min(minMs, Math.floor(currentVelocityMs));
    maxMs = Math.max(maxMs, Math.ceil(currentVelocityMs));
  }

  return {
    minMs: Math.max(500, minMs),
    maxMs,
    stepMs: Math.max(50, Math.round(circularSpeedMs * 0.005)),
    circularSpeedMs,
  };
}

export function createInitialSimulationState(params) {
  return {
    xM: params.distanceM,
    yM: 0,
    vxMs: 0,
    vyMs: params.velocityMs,
    elapsedSeconds: 0,
    orbitsCompleted: 0,
    lastAngleRad: 0,
    trailPoints: [{ xM: params.distanceM, yM: 0 }],
    escaped: false,
    sunGrazing: false,
  };
}

/**
 * Advances the simplified 2D Newtonian two-body orbit simulation using Velocity Verlet
 * in SI units (meters, seconds, m/s). The same state drives both visuals and live telemetry.
 */
export function stepPlanetSimulation(
  prevState,
  params,
  realDeltaSeconds,
  speedMultiplier
) {
  if (prevState.escaped) {
    return prevState;
  }

  const refPeriodSeconds = calculateCircularOrbitalPeriod(params.distanceM);
  const simSecondsPerRealSecond = refPeriodSeconds / REAL_SECONDS_PER_REF_ORBIT;
  const totalSimDt = Math.min(realDeltaSeconds, 0.08) * simSecondsPerRealSecond * speedMultiplier;
  const dt = totalSimDt / VERLET_SUBSTEPS;

  let { xM, yM, vxMs, vyMs, elapsedSeconds, orbitsCompleted, lastAngleRad } = prevState;
  let sunGrazing = prevState.sunGrazing;
  let escaped = prevState.escaped;

  for (let step = 0; step < VERLET_SUBSTEPS; step += 1) {
    const rSq = xM * xM + yM * yM;
    const r = Math.sqrt(rSq);

    if (r < params.distanceM * 0.08) {
      sunGrazing = true;
      break;
    }

    const rCubed = rSq * r;
    const ax1 = (-MU_SUN * xM) / rCubed;
    const ay1 = (-MU_SUN * yM) / rCubed;

    const nextX = xM + vxMs * dt + 0.5 * ax1 * dt * dt;
    const nextY = yM + vyMs * dt + 0.5 * ay1 * dt * dt;

    const nextRSq = nextX * nextX + nextY * nextY;
    const nextR = Math.sqrt(nextRSq);
    if (nextR < params.distanceM * 0.08) {
      xM = nextX;
      yM = nextY;
      sunGrazing = true;
      break;
    }

    const nextRCubed = nextRSq * nextR;
    const ax2 = (-MU_SUN * nextX) / nextRCubed;
    const ay2 = (-MU_SUN * nextY) / nextRCubed;

    vxMs += 0.5 * (ax1 + ax2) * dt;
    vyMs += 0.5 * (ay1 + ay2) * dt;
    xM = nextX;
    yM = nextY;
    elapsedSeconds += dt;

    const currentAngle = Math.atan2(yM, xM);
    // Count a completed orbit when crossing from negative y (-0) to positive y (+0) near +x
    if (lastAngleRad < 0 && currentAngle >= 0 && xM > 0) {
      orbitsCompleted += 1;
    }
    lastAngleRad = currentAngle;

    if (nextR > params.distanceM * 3.1) {
      escaped = true;
      break;
    }
  }

  const lastTrail = prevState.trailPoints[prevState.trailPoints.length - 1];
  const minTrailDist = params.distanceM * 0.045;
  const dxTrail = lastTrail ? xM - lastTrail.xM : minTrailDist;
  const dyTrail = lastTrail ? yM - lastTrail.yM : minTrailDist;
  const shouldAppendTrail =
    !lastTrail || Math.hypot(dxTrail, dyTrail) >= minTrailDist;

  let trailPoints = prevState.trailPoints;
  if (shouldAppendTrail) {
    trailPoints = [...prevState.trailPoints, { xM, yM }];
    if (trailPoints.length > MAX_TRAIL_POINTS) {
      trailPoints = trailPoints.slice(trailPoints.length - MAX_TRAIL_POINTS);
    }
  }

  return {
    xM,
    yM,
    vxMs,
    vyMs,
    elapsedSeconds,
    orbitsCompleted,
    lastAngleRad,
    trailPoints,
    escaped,
    sunGrazing,
  };
}

export function formatDurationFromSeconds(seconds) {
  if (seconds === null || !Number.isFinite(seconds)) {
    return 'Does not return (Escape)';
  }
  const days = seconds / SECONDS_PER_DAY;
  if (days < 730) {
    return `${days.toFixed(1)} Earth days`;
  }
  const years = days / DAYS_PER_YEAR;
  return `${years.toFixed(2)} Earth years`;
}

export function formatMassScientific(massKg) {
  if (!Number.isFinite(massKg) || massKg <= 0) return '0 kg';
  const exponent = Math.floor(Math.log10(massKg));
  const mantissa = massKg / Math.pow(10, exponent);
  return `${mantissa.toFixed(2)} × 10^${exponent} kg`;
}

export function evaluatePlanetExperiment(planet, params) {
  const originalParams = getDefaultExperimentParams(planet);

  const originalGravity = evaluateGravityExperiment({
    massKg: originalParams.massKg,
    radiusM: originalParams.radiusM,
    personMassKg: REFERENCE_PERSON_MASS_KG,
  });
  const modifiedGravity = evaluateGravityExperiment({
    massKg: params.massKg,
    radiusM: params.radiusM,
    personMassKg: REFERENCE_PERSON_MASS_KG,
  });

  const originalOrbit = analyzeOrbitExperiment({
    distanceM: originalParams.distanceM,
    velocityMs: originalParams.velocityMs,
  });
  const modifiedOrbit = analyzeOrbitExperiment({
    distanceM: params.distanceM,
    velocityMs: params.velocityMs,
  });

  const massRatio = params.massKg / originalParams.massKg;
  const radiusRatio = params.radiusM / originalParams.radiusM;
  const distanceRatio = params.distanceM / originalParams.distanceM;
  const velocityRatio = params.velocityMs / originalParams.velocityMs;

  const isModified =
    Math.abs(massRatio - 1) > 0.005 ||
    Math.abs(radiusRatio - 1) > 0.005 ||
    Math.abs(distanceRatio - 1) > 0.005 ||
    Math.abs(velocityRatio - 1) > 0.005;

  return {
    originalParams,
    modifiedParams: params,
    originalGravity,
    modifiedGravity,
    originalOrbit,
    modifiedOrbit,
    ratios: {
      massRatio,
      radiusRatio,
      distanceRatio,
      velocityRatio,
    },
    isModified,
    display: {
      distanceAu: params.distanceM / AU_IN_METERS,
      distanceMillionKm: params.distanceM / 1e9,
      radiusKm: params.radiusM / 1000,
      originalRadiusKm: originalParams.radiusM / 1000,
      originalDistanceAu: originalParams.distanceM / AU_IN_METERS,
      originalDistanceMillionKm: originalParams.distanceM / 1e9,
    },
  };
}
