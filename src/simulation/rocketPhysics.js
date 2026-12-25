import { EARTH_STANDARD_GRAVITY } from './gravity.js';
import {
  ROCKET_BODY_TYPES,
  ROCKET_ENGINE_TYPES,
  ROCKET_FUEL_TYPES,
} from '../data/rocketsData.js';

export const MIN_SAFE_LIFTOFF_TWR = 1.15;
export const MIN_FUEL_FRACTION = 0.2;

export function findRocketParts(config) {
  const bodyType =
    ROCKET_BODY_TYPES.find((b) => b.id === config?.bodyTypeId) || null;
  const engineType =
    ROCKET_ENGINE_TYPES.find((e) => e.id === config?.engineTypeId) || null;
  const fuelType =
    ROCKET_FUEL_TYPES.find((f) => f.id === config?.fuelTypeId) || null;

  return { bodyType, engineType, fuelType };
}

export function validateRocketConfig(config) {
  const errors = {};
  const { bodyType, engineType, fuelType } = findRocketParts(config);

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
export function evaluateRocketPerformance(config) {
  const validation = validateRocketConfig(config);
  const { bodyType, engineType, fuelType } = validation.parts;

  const safeBody = bodyType || ROCKET_BODY_TYPES[1];
  const safeEngine = engineType || ROCKET_ENGINE_TYPES[1];
  const safeFuel = fuelType || ROCKET_FUEL_TYPES[0];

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
      explanation = `Fuel is only ${(fuelFraction * 100).toFixed(1)}% of total rocket mass (needs at least ${MIN_FUEL_FRACTION * 100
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

