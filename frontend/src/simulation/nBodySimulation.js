import { GRAVITATIONAL_CONSTANT, calculateSurfaceGravity } from './gravity.js';
import {
  AU_IN_METERS,
  SECONDS_PER_DAY,
  SUN_MASS_KG,
  analyzeOrbitExperiment,
  calculateCircularOrbitalSpeed,
} from './orbitalMechanics.js';

export const SOFTENING_LENGTH_M = 1.5e9; // 1.5 million km safeguard against 1/r² singularities
export const BASE_SIM_SECONDS_PER_REAL_SEC = 15 * SECONDS_PER_DAY;
export const MAX_VERLET_SUBSTEP_SECONDS = 21600; // 6 hours max substep for numerical stability
export const MAX_TRAIL_LENGTH = 120;

export function createSunBody() {
  return {
    id: 'sun',
    name: 'Sun',
    isStar: true,
    isCustom: false,
    massKg: SUN_MASS_KG,
    radiusM: 696340000,
    xM: 0,
    yM: 0,
    vxMs: 0,
    vyMs: 0,
    axMs2: 0,
    ayMs2: 0,
    color: '#fde047',
    hasRings: false,
    ringColor: null,
    trail: [],
  };
}

export function createBodyFromPlanet(planet, angleRad = 0) {
  const massKg = Math.max(1, Number(planet.metrics.massKg) || 1e24);
  const radiusM = Math.max(1000, ((Number(planet.metrics.diameterKm) || 12742) * 1000) / 2);
  const distanceM = Math.max(1e9, (Number(planet.metrics.distanceMillionKm) || 149.6) * 1e9);

  const speedMs = Number.isFinite(planet.metrics.initialVelocityMs)
    ? planet.metrics.initialVelocityMs
    : calculateCircularOrbitalSpeed(distanceM, SUN_MASS_KG);

  const xM = distanceM * Math.cos(angleRad);
  const yM = distanceM * Math.sin(angleRad);
  const vxMs = -speedMs * Math.sin(angleRad);
  const vyMs = speedMs * Math.cos(angleRad);

  return {
    id: planet.id,
    name: planet.name,
    isStar: false,
    isCustom: Boolean(planet.isCustom),
    massKg,
    radiusM,
    xM,
    yM,
    vxMs,
    vyMs,
    axMs2: 0,
    ayMs2: 0,
    color: planet.visual?.baseColor || '#38bdf8',
    hasRings: Boolean(planet.visual?.hasRings),
    ringColor: planet.visual?.ringColor || null,
    trail: [{ xM, yM }],
  };
}

/**
 * Computes Newtonian N-body gravitational accelerations in SI units (m/s²):
 * a_i = Σ_{j != i} G * m_j * (r_j - r_i) / (|r_j - r_i|² + ε²)^(3/2)
 */
export function computeNBodyAccelerations(bodies) {
  const count = bodies.length;
  const accelerations = Array.from({ length: count }, () => ({ axMs2: 0, ayMs2: 0 }));
  const epsSq = SOFTENING_LENGTH_M * SOFTENING_LENGTH_M;

  for (let i = 0; i < count; i += 1) {
    const bodyI = bodies[i];
    let ax = 0;
    let ay = 0;

    for (let j = 0; j < count; j += 1) {
      if (i === j) continue;
      const bodyJ = bodies[j];
      if (!Number.isFinite(bodyJ.massKg) || bodyJ.massKg <= 0) continue;

      const dx = bodyJ.xM - bodyI.xM;
      const dy = bodyJ.yM - bodyI.yM;
      const distSq = dx * dx + dy * dy + epsSq;
      if (!Number.isFinite(distSq) || distSq <= 0) continue;

      const invDist3 = 1 / (distSq * Math.sqrt(distSq));
      const factor = GRAVITATIONAL_CONSTANT * bodyJ.massKg * invDist3;
      if (!Number.isFinite(factor)) continue;

      ax += factor * dx;
      ay += factor * dy;
    }

    accelerations[i].axMs2 = ax;
    accelerations[i].ayMs2 = ay;
  }

  return accelerations;
}

export function createSolarSystemBodies(planetsList) {
  const sun = createSunBody();

  const planetBodies = planetsList.map((planet, index) => {
    const spreadAngleRad = ((index * 47) % 360) * (Math.PI / 180);
    return createBodyFromPlanet(planet, spreadAngleRad);
  });

  // Balance total linear momentum by giving the Sun a small opposite recoil velocity
  let totalPx = 0;
  let totalPy = 0;
  for (const body of planetBodies) {
    totalPx += body.massKg * body.vxMs;
    totalPy += body.massKg * body.vyMs;
  }
  sun.vxMs = -totalPx / sun.massKg;
  sun.vyMs = -totalPy / sun.massKg;

  const bodies = [sun, ...planetBodies];
  const initialAcc = computeNBodyAccelerations(bodies);
  return bodies.map((body, idx) => ({
    ...body,
    axMs2: initialAcc[idx].axMs2,
    ayMs2: initialAcc[idx].ayMs2,
  }));
}

/**
 * Velocity Verlet integrator advancing all bodies simultaneously under mutual gravity.
 */
export function stepNBodySimulation(
  bodies,
  totalDtSeconds,
  maxSubstepSeconds = MAX_VERLET_SUBSTEP_SECONDS
) {
  if (!Array.isArray(bodies) || bodies.length === 0 || totalDtSeconds <= 0) {
    return bodies;
  }

  const substeps = Math.max(1, Math.ceil(totalDtSeconds / maxSubstepSeconds));
  const dt = totalDtSeconds / substeps;
  const halfDt = 0.5 * dt;

  // Work on mutable clones inside the substep loop for performance on student laptops
  const working = bodies.map((b) => ({ ...b }));
  let acc = computeNBodyAccelerations(working);

  for (let s = 0; s < substeps; s += 1) {
    // 1. Half-step velocity & full-step position
    for (let i = 0; i < working.length; i += 1) {
      const b = working[i];
      b.vxMs += acc[i].axMs2 * halfDt;
      b.vyMs += acc[i].ayMs2 * halfDt;
      b.xM += b.vxMs * dt;
      b.yM += b.vyMs * dt;
    }

    // 2. Recompute mutual accelerations at updated positions
    acc = computeNBodyAccelerations(working);

    // 3. Second half-step velocity
    for (let i = 0; i < working.length; i += 1) {
      const b = working[i];
      b.vxMs += acc[i].axMs2 * halfDt;
      b.vyMs += acc[i].ayMs2 * halfDt;
      b.axMs2 = acc[i].axMs2;
      b.ayMs2 = acc[i].ayMs2;
    }
  }

  // Update visual trails when a body moves noticeably
  for (let i = 0; i < working.length; i += 1) {
    const b = working[i];
    if (b.isStar) continue;

    const prevTrail = bodies[i].trail || [];
    const lastPt = prevTrail[prevTrail.length - 1];
    const radialDist = Math.hypot(b.xM, b.yM);
    const minStep = Math.max(1.5e9, radialDist * 0.035);

    if (!lastPt || Math.hypot(b.xM - lastPt.xM, b.yM - lastPt.yM) >= minStep) {
      const nextTrail = [...prevTrail, { xM: b.xM, yM: b.yM }];
      b.trail =
        nextTrail.length > MAX_TRAIL_LENGTH
          ? nextTrail.slice(nextTrail.length - MAX_TRAIL_LENGTH)
          : nextTrail;
    } else {
      b.trail = prevTrail;
    }
  }

  return working;
}

/**
 * Computes physical telemetry for a selected body relative to the Sun (or system origin).
 */
export function getBodyTelemetry(body, sunBody) {
  const refX = sunBody ? sunBody.xM : 0;
  const refY = sunBody ? sunBody.yM : 0;
  const refVx = sunBody ? sunBody.vxMs : 0;
  const refVy = sunBody ? sunBody.vyMs : 0;

  const relX = body.xM - refX;
  const relY = body.yM - refY;
  const relVx = body.vxMs - refVx;
  const relVy = body.vyMs - refVy;

  const distanceM = Math.hypot(relX, relY);
  const speedMs = Math.hypot(body.vxMs, body.vyMs);
  const relativeSpeedMs = Math.hypot(relVx, relVy);
  const accelerationMs2 = Math.hypot(body.axMs2, body.ayMs2);
  const surfaceGravityMs2 = calculateSurfaceGravity(body.massKg, body.radiusM);

  const orbitEstimate =
    !body.isStar && distanceM > 1e7
      ? analyzeOrbitExperiment({
          distanceM,
          velocityMs: relativeSpeedMs,
          centralMassKg: sunBody ? sunBody.massKg : SUN_MASS_KG,
        })
      : null;

  return {
    distanceM,
    distanceAu: distanceM / AU_IN_METERS,
    distanceMillionKm: distanceM / 1e9,
    speedMs,
    speedKmPerSec: speedMs / 1000,
    accelerationMs2,
    surfaceGravityMs2,
    orbitEstimate,
  };
}

/**
 * Conservation diagnostics for physics validation (momentum & mechanical energy).
 */
export function computeSystemDiagnostics(bodies) {
  let px = 0;
  let py = 0;
  let kineticEnergyJ = 0;
  let potentialEnergyJ = 0;
  const epsSq = SOFTENING_LENGTH_M * SOFTENING_LENGTH_M;

  for (let i = 0; i < bodies.length; i += 1) {
    const bi = bodies[i];
    px += bi.massKg * bi.vxMs;
    py += bi.massKg * bi.vyMs;
    const vSq = bi.vxMs * bi.vxMs + bi.vyMs * bi.vyMs;
    kineticEnergyJ += 0.5 * bi.massKg * vSq;

    for (let j = i + 1; j < bodies.length; j += 1) {
      const bj = bodies[j];
      const dx = bj.xM - bi.xM;
      const dy = bj.yM - bi.yM;
      const dist = Math.sqrt(dx * dx + dy * dy + epsSq);
      potentialEnergyJ -= (GRAVITATIONAL_CONSTANT * bi.massKg * bj.massKg) / dist;
    }
  }

  return {
    px,
    py,
    totalMomentum: Math.hypot(px, py),
    kineticEnergyJ,
    potentialEnergyJ,
    totalEnergyJ: kineticEnergyJ + potentialEnergyJ,
  };
}

export function cloneBodiesSnapshot(bodies) {
  return bodies.map((b) => ({
    ...b,
    trail: (b.trail || []).map((pt) => ({ ...pt })),
  }));
}
