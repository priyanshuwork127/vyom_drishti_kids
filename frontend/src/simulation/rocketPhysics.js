import { EARTH_STANDARD_GRAVITY } from './gravity.js';
import {
  ROCKET_BODY_TYPES,
  ROCKET_ENGINE_TYPES,
  ROCKET_FUEL_TYPES,
} from '../data/rocketsData.js';
import { atmosphericDensity, altitudeGravity, atmosphericDrag } from './atmosphere.js';
import { getSpecificImpulse, calculateFuelFlowRateKgPerSecond } from './fuel.js';

export const DEFAULT_ROCKET_CATALOG = {
  bodies: ROCKET_BODY_TYPES,
  engines: ROCKET_ENGINE_TYPES,
  fuelTypes: ROCKET_FUEL_TYPES,
};

export const MIN_SAFE_LIFTOFF_TWR = 1.15;
export const MIN_FUEL_FRACTION = 0.2;
export const DEFAULT_TARGET_ALTITUDE_M = 100_000;

function safeNumber(value, fallback = 0) {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

export function findRocketParts(config, catalog = DEFAULT_ROCKET_CATALOG) {
  const bodyType =
    catalog.bodies.find((b) => b.id === config?.bodyTypeId) || null;
  const engineType =
    catalog.engines.find((e) => e.id === config?.engineTypeId) || null;
  const fuelType =
    catalog.fuelTypes.find((f) => f.id === config?.fuelTypeId) || null;

  return { bodyType, engineType, fuelType };
}

export function validateRocketConfig(config, catalog = DEFAULT_ROCKET_CATALOG) {
  const errors = {};
  const { bodyType, engineType, fuelType } = findRocketParts(config, catalog);

  const trimmedName = String(config?.name ?? '').trim();
  if (!trimmedName) {
    errors.name = 'Please give your rocket a name.';
  } else if (trimmedName.length > 30) {
    errors.name = 'Keep rocket name under 30 characters.';
  }

  if (!bodyType) errors.bodyTypeId = 'Choose a valid rocket body type.';
  if (!engineType) errors.engineTypeId = 'Choose a valid engine type.';
  if (!fuelType) errors.fuelTypeId = 'Choose a valid fuel type.';

  const stages = Number(config?.stages);
  if (!Number.isInteger(stages) || stages < 1 || stages > 3) {
    errors.stages = 'Stages must be 1, 2, or 3.';
  }

  const engineThrustKn = Number(config?.engineThrustKn);
  if (!Number.isFinite(engineThrustKn) || engineThrustKn <= 0 || engineThrustKn > 25000) {
    errors.engineThrustKn = 'Engine thrust must be between 1 kN and 25,000 kN.';
  }

  const fuelCapacityKg = Number(config?.fuelCapacityKg);
  if (!Number.isFinite(fuelCapacityKg) || fuelCapacityKg <= 0) {
    errors.fuelCapacityKg = 'Fuel capacity must be greater than 0 kg.';
  } else if (bodyType && fuelCapacityKg > bodyType.maxFuelCapacityKg) {
    errors.fuelCapacityKg = `${bodyType.name} tanks hold at most ${bodyType.maxFuelCapacityKg.toLocaleString()} kg of fuel.`;
  }

  const payloadMassKg = Number(config?.payloadMassKg);
  if (!Number.isFinite(payloadMassKg) || payloadMassKg < 0 || payloadMassKg > 100000) {
    errors.payloadMassKg = 'Payload mass must be 0 kg or more.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    parts: { bodyType, engineType, fuelType },
  };
}

/**
 * Computes SI rocket mass breakdown, total thrust, TWR = Thrust / (Mass × g),
 * and multi-factor launch readiness (never relying on TWR alone).
 */
export function evaluateRocketPerformance(config, catalog = DEFAULT_ROCKET_CATALOG) {
  const validation = validateRocketConfig(config, catalog);
  const { bodyType, engineType, fuelType } = validation.parts;

  const safeBody = bodyType || catalog.bodies[0] || ROCKET_BODY_TYPES[1];
  const safeEngine = engineType || catalog.engines[0] || ROCKET_ENGINE_TYPES[1];
  const safeFuel = fuelType || catalog.fuelTypes[0] || ROCKET_FUEL_TYPES[0];

  const stages = Math.max(1, Math.min(3, Math.round(Number(config?.stages) || 1)));
  const engineThrustKn = Math.max(0, Number(config?.engineThrustKn) || 0);
  const fuelMassKg = Math.max(0, Number(config?.fuelCapacityKg) || 0);
  const payloadMassKg = Math.max(0, Number(config?.payloadMassKg) || 0);

  const dryMassKg =
    safeBody.baseDryMassKg +
    safeEngine.engineMassKg * stages +
    safeBody.stageStructureMassKg * (stages - 1);

  const totalMassKg = dryMassKg + fuelMassKg + payloadMassKg;
  const totalThrustN = engineThrustKn * 1000;
  const weightN = totalMassKg * EARTH_STANDARD_GRAVITY;
  const twr = weightN > 0 ? totalThrustN / weightN : 0;
  const fuelFraction = totalMassKg > 0 ? fuelMassKg / totalMassKg : 0;

  const payloadWithinCapacity = payloadMassKg <= safeBody.maxPayloadKg;
  const fuelWithinTank =
    fuelMassKg > 0 && fuelMassKg <= safeBody.maxFuelCapacityKg;
  const hasEnoughFuelRatio = fuelFraction >= MIN_FUEL_FRACTION;
  const hasMinimumTwr = twr >= MIN_SAFE_LIFTOFF_TWR;

  const checks = [
    {
      id: 'config',
      label: 'Valid inputs & tank size',
      passed: validation.isValid && fuelWithinTank && hasEnoughFuelRatio,
    },
    {
      id: 'payload',
      label: `Payload ≤ ${safeBody.maxPayloadKg.toLocaleString()} kg`,
      passed: payloadWithinCapacity,
    },
    {
      id: 'twr',
      label: `Liftoff TWR ≥ ${MIN_SAFE_LIFTOFF_TWR.toFixed(2)}`,
      passed: hasMinimumTwr,
    },
  ];

  let status = 'Ready for launch';
  let statusTone = 'ready';
  let explanation =
    'All safety checks passed! Thrust exceeds Earth’s pull with a safe climb margin, payload fits the frame, and fuel tanks are properly filled.';

  if (!validation.isValid || !fuelWithinTank || !hasEnoughFuelRatio) {
    status = 'Invalid configuration';
    statusTone = 'invalid';
    if (!validation.isValid) {
      const firstError = Object.values(validation.errors)[0];
      explanation = firstError || 'Fix the highlighted configuration inputs before launch.';
    } else if (!hasEnoughFuelRatio) {
      explanation = `Fuel is only ${(fuelFraction * 100).toFixed(1)}% of total rocket mass (needs at least ${
        MIN_FUEL_FRACTION * 100
      }%). Even if TWR > 1, a rocket without enough fuel cannot climb to space!`;
    }
  } else if (!payloadWithinCapacity) {
    status = 'Payload exceeds capacity';
    statusTone = 'warning';
    explanation = `Your ${payloadMassKg.toLocaleString()} kg payload is too heavy for the ${safeBody.name} frame (limit: ${safeBody.maxPayloadKg.toLocaleString()} kg). Reduce payload mass or switch to a larger body type.`;
  } else if (twr <= 1.0) {
    status = 'Needs more thrust';
    statusTone = 'danger';
    explanation = `TWR is ${twr.toFixed(2)} (below 1.0), which means engine thrust (${totalThrustN.toLocaleString()} N) cannot overcome Earth’s gravity pull (${Math.round(weightN).toLocaleString()} N) at liftoff.`;
  } else if (!hasMinimumTwr) {
    status = 'Needs more thrust';
    statusTone = 'warning';
    explanation = `TWR is ${twr.toFixed(2)} (above 1.0, so thrust exceeds weight), but rockets need at least TWR ≥ ${MIN_SAFE_LIFTOFF_TWR.toFixed(2)} to climb away from the launch pad reliably without wasting too much fuel.`;
  }

  return {
    parts: {
      bodyType: safeBody,
      engineType: safeEngine,
      fuelType: safeFuel,
    },
    validation,
    metrics: {
      dryMassKg,
      fuelMassKg,
      payloadMassKg,
      totalMassKg,
      engineThrustKn,
      totalThrustN,
      weightN,
      twr,
      fuelFraction,
      gravityMs2: EARTH_STANDARD_GRAVITY,
    },
    readiness: {
      status,
      statusTone,
      explanation,
      checks,
      isReady: status === 'Ready for launch',
    },
  };
}

// ---------------------------------------------------------------------------
// Lightweight vertical launch physics (independent of React rendering)
// ---------------------------------------------------------------------------
export function buildRocketStageModel(config, catalog = DEFAULT_ROCKET_CATALOG) {
  const performance = evaluateRocketPerformance(config, catalog);
  const stages = Math.max(1, Math.min(3, Math.round(safeNumber(config?.stages, 1))));
  const totalFuel = Math.max(0, safeNumber(config?.fuelCapacityKg, 0));
  const configured = Array.isArray(config?.stageConfigs) ? config.stageConfigs : [];
  const weights = stages === 3 ? [0.46, 0.36, 0.18] : stages === 2 ? [0.68, 0.32] : [1];
  const thrustRatios = stages === 3 ? [1, 0.75, 0.55] : stages === 2 ? [1, 0.62] : [1];

  return Array.from({ length: stages }, (_, index) => {
    const stageNumber = index + 1;
    const saved = configured[index] || {};
    return {
      stageNumber,
      fuelKg: Math.max(0, safeNumber(saved.fuelKg, totalFuel * weights[index])),
      thrustRatio: Math.max(0.1, Math.min(1.5, safeNumber(saved.thrustRatio, thrustRatios[index]))),
      separationAltitudeM: safeNumber(saved.separationAltitudeM, 0),
      structureMassKg: stageNumber === stages
        ? 0
        : performance.parts.bodyType.stageStructureMassKg,
      engineMassKg: performance.parts.engineType.engineMassKg,
    };
  });
}

export function createLaunchState(config, catalog = DEFAULT_ROCKET_CATALOG) {
  const validation = validateRocketConfig(config, catalog);
  const performance = evaluateRocketPerformance(config, catalog);
  if (!validation.isValid) {
    return { status: 'failed', outcome: 'Simulation failed due to invalid configuration', positionM: 0, velocityMs: 0, accelerationMs2: 0, thrustN: 0, dragN: 0, densityKgM3: 1.225, massKg: 0, remainingFuelKg: 0, elapsedS: 0, currentStage: 1, stages: [], separationNotice: '', twr: 0, valid: false };
  }

  const stages = buildRocketStageModel(config, catalog);
  const stageFuel = stages.map((stage) => stage.fuelKg);
  const originalStageFuelTotal = stageFuel.reduce((sum, fuel) => sum + fuel, 0);
  const configuredFuel = Math.max(0, safeNumber(config.fuelCapacityKg, 0));
  if (originalStageFuelTotal > 0) {
    const scale = configuredFuel / originalStageFuelTotal;
    for (let i = 0; i < stageFuel.length; i += 1) stageFuel[i] *= scale;
  }

  const totalThrustN = safeNumber(config.engineThrustKn, 0) * 1000;
  const referenceArea = performance.parts.bodyType.id === 'heavy-lifter'
    ? 18
    : performance.parts.bodyType.id === 'light-scout'
      ? 5
      : 10;

  return {
    status: 'ready',
    outcome: '',
    positionM: 0,
    velocityMs: 0,
    accelerationMs2: 0,
    thrustN: 0,
    dragN: 0,
    densityKgM3: atmosphericDensity(0),
    massKg: performance.metrics.totalMassKg,
    dryMassKg: performance.metrics.dryMassKg,
    remainingFuelKg: configuredFuel,
    stageFuel,
    elapsedS: 0,
    currentStage: 1,
    stages,
    separationNotice: '',
    separationFlashS: 0,
    twr: performance.metrics.twr,
    totalThrustN,
    referenceAreaM2: referenceArea,
    targetAltitudeM: DEFAULT_TARGET_ALTITUDE_M,
    valid: true,
  };
}

export function getCurrentStageThrust(state) {
  if (!state.valid || state.status !== 'flying') return 0;
  const stageIndex = Math.max(0, Math.min(state.currentStage - 1, state.stages.length - 1));
  const stage = state.stages[stageIndex];
  if (!stage || state.stageFuel[stageIndex] <= 0) return 0;
  return state.totalThrustN * stage.thrustRatio;
}

export function stepRocketLaunch(state, config, dtSeconds) {
  if (!state.valid) return state;
  const dt = Math.max(0.01, Math.min(0.25, safeNumber(dtSeconds, 0.1)));
  if (state.status !== 'flying') return state;

  if (!Number.isFinite(state.positionM) || state.positionM < 0 || state.positionM > 2_000_000 || state.elapsedS > 3600) {
    return { ...state, status: 'finished', outcome: 'Simulation failed due to numerical instability' };
  }

  const stageIndex = state.currentStage - 1;
  const stage = state.stages[stageIndex];
  if (!stage) {
    return { ...state, status: 'finished', outcome: 'Fuel exhausted before reaching target altitude' };
  }

  let thrustN = state.stageFuel[stageIndex] > 0
    ? state.totalThrustN * stage.thrustRatio
    : 0;

  const altitude = Math.max(0, state.positionM);
  const density = atmosphericDensity(altitude);
  const dragN = atmosphericDrag({ density, dragCoefficient: 0.75, referenceAreaM2: state.referenceAreaM2, velocityMs: state.velocityMs });
  const gravity = altitudeGravity(altitude);

  const isp = getSpecificImpulse(config);
  const massBeforeFuel = Math.max(1, state.massKg);
  const fuelFlow = calculateFuelFlowRateKgPerSecond(thrustN, isp, gravity);
  const fuelAvailable = state.stageFuel[stageIndex];
  const burnKg = Math.min(fuelAvailable, fuelFlow * dt);

  if (fuelAvailable <= 0.0001 || burnKg <= 0) thrustN = 0;
  const stageFuel = [...state.stageFuel];
  stageFuel[stageIndex] = Math.max(0, stageFuel[stageIndex] - burnKg);
  let remainingFuel = stageFuel.reduce((sum, fuel) => sum + fuel, 0);

  let dryMassKg = state.dryMassKg - (burnKg > 0 ? 0 : 0);
  let massKg = Math.max(1, dryMassKg + remainingFuel + safeNumber(config.payloadMassKg, 0));
  // Explicitly account for burned propellant by subtracting it from total mass.
  massKg = massBeforeFuel - burnKg;

  const netForce = thrustN - dragN;
  const acceleration = (netForce / massKg) - gravity;
  let velocity = state.velocityMs + acceleration * dt;
  let position = state.positionM + velocity * dt;

  if (position < 0) {
    position = 0;
    if (velocity < 0) velocity = 0;
  }

  const gravityBelowThrust = (thrustN - dragN) / massKg;
  const separationAltitudeCondition = stage.separationAltitudeM > 0 && position >= stage.separationAltitudeM;
  let separationNotice = state.separationNotice;
  let separationFlashS = Math.max(0, state.separationFlashS - dt);
  let currentStage = state.currentStage;

  const shouldSeparate = (stageFuel[stageIndex] <= 0.0001 || separationAltitudeCondition) && currentStage < state.stages.length;
  if (shouldSeparate) {
    currentStage += 1;
    dryMassKg -= stage.engineMassKg + stage.structureMassKg;
    separationNotice = `Stage ${state.currentStage} separated. Stage ${currentStage} is now active.`;
    separationFlashS = 4;
  }

  const twr = massKg > 0 ? thrustN / (massKg * gravity) : 0;
  let status = 'flying';
  let outcome = '';

  if (position >= state.targetAltitudeM) {
    status = 'finished';
    outcome = 'Successful ascent';
  } else if (state.elapsedS > 900) {
    status = 'finished';
    outcome = 'Fuel exhausted before reaching target altitude';
  } else if (remainingFuel <= 0.0001 && currentStage >= state.stages.length && thrustN <= 0) {
    status = 'finished';
    outcome = 'Fuel exhausted before reaching target altitude';
  } else if (state.elapsedS < 20 && twr < 1) {
    status = 'finished';
    outcome = 'Insufficient thrust';
  } else if (state.elapsedS > 30 && velocity < 0 && position <= 1) {
    status = 'finished';
    outcome = 'Fuel exhausted before reaching target altitude';
  } else if (!Number.isFinite(acceleration) || !Number.isFinite(velocity) || !Number.isFinite(position)) {
    status = 'finished';
    outcome = 'Simulation failed due to numerical instability';
  }

  return {
    ...state,
    status,
    outcome,
    positionM: Math.max(0, position),
    velocityMs: Number.isFinite(velocity) ? velocity : 0,
    accelerationMs2: acceleration,
    thrustN,
    dragN,
    densityKgM3: density,
    massKg: Math.max(1, dryMassKg + remainingFuel + safeNumber(config.payloadMassKg, 0)),
    dryMassKg,
    remainingFuelKg: remainingFuel,
    stageFuel,
    elapsedS: state.elapsedS + dt,
    currentStage,
    separationNotice,
    separationFlashS,
    twr,
    gravityBelowThrust,
  };
}

export function abortLaunch(state) {
  if (state.status !== 'flying' && state.status !== 'countdown') return state;
  return { ...state, status: 'finished', outcome: 'Launch aborted', thrustN: 0 };
}

