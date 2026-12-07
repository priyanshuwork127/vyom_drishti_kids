import { GRAVITATIONAL_CONSTANT } from './gravity.js';

export const SUN_MASS_KG = 1.98847e30; // kg
export const MU_SUN = GRAVITATIONAL_CONSTANT * SUN_MASS_KG; // m³ · s⁻²
export const AU_IN_METERS = 1.495978707e11; // m
export const SECONDS_PER_DAY = 86400; // s
export const DAYS_PER_YEAR = 365.25;

/**
 * Circular orbital speed around a central body: v_circ = sqrt(G * M_central / r)
 */
export function calculateCircularOrbitalSpeed(distanceM, centralMassKg = SUN_MASS_KG) {
  if (!Number.isFinite(distanceM) || distanceM <= 0) return 0;
  const mu = GRAVITATIONAL_CONSTANT * centralMassKg;
  return Math.sqrt(mu / distanceM);
}

/**
 * Circular orbital period around a central body: T = 2π * sqrt(r³ / (G * M_central))
 */
export function calculateCircularOrbitalPeriod(distanceM, centralMassKg = SUN_MASS_KG) {
  if (!Number.isFinite(distanceM) || distanceM <= 0) return 0;
  const mu = GRAVITATIONAL_CONSTANT * centralMassKg;
  return 2 * Math.PI * Math.sqrt(Math.pow(distanceM, 3) / mu);
}

/**
 * Escape speed from distance r around central body: v_esc = sqrt(2 * G * M_central / r)
 */
export function calculateEscapeSpeed(distanceM, centralMassKg = SUN_MASS_KG) {
  return Math.SQRT2 * calculateCircularOrbitalSpeed(distanceM, centralMassKg);
}

/**
 * Analyzes both the circular reference orbit at distance r0 AND the actual
 * Newtonian two-body trajectory produced by tangential initial velocity v0.
 */
export function analyzeOrbitExperiment({
  distanceM,
  velocityMs,
  centralMassKg = SUN_MASS_KG,
}) {
  const mu = GRAVITATIONAL_CONSTANT * centralMassKg;
  const circularSpeedMs = calculateCircularOrbitalSpeed(distanceM, centralMassKg);
  const circularPeriodSeconds = calculateCircularOrbitalPeriod(distanceM, centralMassKg);
  const escapeSpeedMs = Math.SQRT2 * circularSpeedMs;

  const specificEnergyJPerKg = 0.5 * velocityMs * velocityMs - mu / distanceM;
  const specificAngularMomentum = distanceM * velocityMs;
  const semiLatusRectumM = (specificAngularMomentum * specificAngularMomentum) / mu;

  const speedRatio = circularSpeedMs > 0 ? velocityMs / circularSpeedMs : 1;
  const isEscape = specificEnergyJPerKg >= 0 || velocityMs >= escapeSpeedMs * 0.999;

  if (isEscape) {
    const eccentricity = Math.max(1, Math.abs((velocityMs * velocityMs * distanceM) / mu - 1));
    return {
      distanceM,
      velocityMs,
      circularSpeedMs,
      circularPeriodSeconds,
      escapeSpeedMs,
      speedRatio,
      specificEnergyJPerKg,
      eccentricity,
      semiLatusRectumM,
      semiMajorAxisM: null,
      perihelionM: distanceM,
      aphelionM: null,
      actualPeriodSeconds: null,
      isBound: false,
      trajectoryType: 'escape',
    };
  }

  const semiMajorAxisM = -mu / (2 * specificEnergyJPerKg);
  const eccentricity = Math.sqrt(Math.max(0, 1 - semiLatusRectumM / semiMajorAxisM));
  const perihelionM = semiMajorAxisM * (1 - eccentricity);
  const aphelionM = semiMajorAxisM * (1 + eccentricity);
  const actualPeriodSeconds =
    2 * Math.PI * Math.sqrt(Math.pow(semiMajorAxisM, 3) / mu);

  let trajectoryType = 'circular';
  if (eccentricity >= 0.015) {
    trajectoryType = velocityMs < circularSpeedMs ? 'inner-ellipse' : 'outer-ellipse';
  }

  return {
    distanceM,
    velocityMs,
    circularSpeedMs,
    circularPeriodSeconds,
    escapeSpeedMs,
    speedRatio,
    specificEnergyJPerKg,
    eccentricity,
    semiLatusRectumM,
    semiMajorAxisM,
    perihelionM,
    aphelionM,
    actualPeriodSeconds,
    isBound: true,
    trajectoryType,
  };
}

/**
 * Samples the analytical predicted trajectory in meters for SVG path rendering.
 * Planet starts at (distanceM, 0) moving counter-clockwise (+y initial velocity).
 */
export function samplePredictedOrbitPoints(
  { distanceM, velocityMs, centralMassKg = SUN_MASS_KG },
  numPoints = 128
) {
  const analysis = analyzeOrbitExperiment({ distanceM, velocityMs, centralMassKg });
  const { eccentricity, semiLatusRectumM, circularSpeedMs, isBound } = analysis;

  if (!isBound) {
    // Open hyperbolic/parabolic forward arc from theta = 0 up to safe radius
    const points = [];
    const maxRadius = distanceM * 2.8;
    const maxAngle = Math.PI * 0.78;
    for (let i = 0; i <= 64; i += 1) {
      const theta = (i / 64) * maxAngle;
      const denom = 1 + eccentricity * Math.cos(theta);
      if (denom <= 0.12) break;
      const r = semiLatusRectumM / denom;
      if (r > maxRadius) break;
      points.push({
        xM: r * Math.cos(theta),
        yM: r * Math.sin(theta),
      });
    }
    return points;
  }

  // For v0 < v_circ, launch point (theta = 0) is apoapsis: r = p / (1 - e cos theta)
  // For v0 >= v_circ, launch point (theta = 0) is periapsis: r = p / (1 + e cos theta)
  const sign = velocityMs < circularSpeedMs ? -1 : 1;
  const points = [];
  for (let i = 0; i <= numPoints; i += 1) {
    const theta = (i / numPoints) * 2 * Math.PI;
    const denom = 1 + sign * eccentricity * Math.cos(theta);
    const r = denom > 0.05 ? semiLatusRectumM / denom : distanceM;
    points.push({
      xM: r * Math.cos(theta),
      yM: r * Math.sin(theta),
    });
  }
  return points;
}
