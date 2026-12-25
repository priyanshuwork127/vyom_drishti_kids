import { DEFAULT_ROCKET_CONFIG } from './rocketsData';

export const PART_CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'nose', label: 'Nose' },
  { id: 'body', label: 'Body' },
  { id: 'engine', label: 'Engine' },
  { id: 'fuel', label: 'Fuel' },
  { id: 'extras', label: 'Extras' },
];

export const ROCKET_PARTS_LIBRARY = [
  // Nose Cones
  {
    id: 'nose-standard',
    category: 'nose',
    slot: 'nose',
    name: 'Standard',
    groupTitle: 'Nose Cones',
    massKg: 420,
    spec: 'Balanced shape',
  },
  {
    id: 'nose-aerodynamic',
    category: 'nose',
    slot: 'nose',
    name: 'Aerodynamic',
    groupTitle: 'Nose Cones',
    massKg: 380,
    spec: 'Low air drag',
  },
  {
    id: 'nose-rounded',
    category: 'nose',
    slot: 'nose',
    name: 'Rounded',
    groupTitle: 'Nose Cones',
    massKg: 520,
    spec: 'Extra crew room',
  },

  // Rocket Bodies
  {
    id: 'body-small',
    category: 'body',
    slot: 'body',
    bodyTypeId: 'light-scout',
    name: 'Small',
    groupTitle: 'Body Stages',
    massKg: 4200,
    maxPayloadKg: 2500,
    maxFuelCapacityKg: 35000,
    spec: 'Max 2.5t payload',
  },
  {
    id: 'body-medium',
    category: 'body',
    slot: 'body',
    bodyTypeId: 'medium-explorer',
    name: 'Medium',
    groupTitle: 'Body Stages',
    massKg: 11500,
    maxPayloadKg: 10000,
    maxFuelCapacityKg: 120000,
    spec: 'Max 10t payload',
  },
  {
    id: 'body-heavy',
    category: 'body',
    slot: 'body',
    bodyTypeId: 'heavy-lifter',
    name: 'Heavy',
    groupTitle: 'Body Stages',
    massKg: 26000,
    maxPayloadKg: 28000,
    maxFuelCapacityKg: 320000,
    spec: 'Max 28t payload',
  },

  // Engines
  {
    id: 'engine-light',
    category: 'engine',
    slot: 'engine',
    engineTypeId: 'solid-booster',
    thrustKn: 650,
    name: 'Light',
    groupTitle: 'Engines',
    massKg: 950,
    spec: '650 kN thrust',
  },
  {
    id: 'engine-medium',
    category: 'engine',
    slot: 'engine',
    engineTypeId: 'kerolox-main',
    thrustKn: 1850,
    name: 'Medium',
    groupTitle: 'Engines',
    massKg: 1850,
    spec: '1,850 kN thrust',
  },
  {
    id: 'engine-heavy',
    category: 'engine',
    slot: 'engine',
    engineTypeId: 'methalox-next',
    thrustKn: 4800,
    name: 'Heavy',
    groupTitle: 'Engines',
    massKg: 2900,
    spec: '4,800 kN thrust',
  },

  // Fuel Tanks
  {
    id: 'fuel-small',
    category: 'fuel',
    slot: 'fuelTank',
    fuelTypeId: 'kerolox',
    fuelCapacityKg: 28000,
    name: 'Small',
    groupTitle: 'Fuel Tanks',
    massKg: 28000,
    spec: '28,000 kg fuel',
  },
  {
    id: 'fuel-medium',
    category: 'fuel',
    slot: 'fuelTank',
    fuelTypeId: 'kerolox',
    fuelCapacityKg: 95000,
    name: 'Medium',
    groupTitle: 'Fuel Tanks',
    massKg: 95000,
    spec: '95,000 kg fuel',
  },
  {
    id: 'fuel-large',
    category: 'fuel',
    slot: 'fuelTank',
    fuelTypeId: 'methalox',
    fuelCapacityKg: 220000,
    name: 'Large',
    groupTitle: 'Fuel Tanks',
    massKg: 220000,
    spec: '220,000 kg fuel',
  },

  // Extras: Boosters, Fins, Payload
  {
    id: 'booster-side',
    category: 'extras',
    slot: 'booster',
    name: 'Side Booster',
    groupTitle: 'Boosters',
    massKg: 3200,
    bonusThrustKn: 700,
    spec: '+700 kN lift',
  },
  {
    id: 'booster-solid',
    category: 'extras',
    slot: 'booster',
    name: 'Solid Booster',
    groupTitle: 'Boosters',
    massKg: 4500,
    bonusThrustKn: 1100,
    spec: '+1,100 kN lift',
  },
  {
    id: 'fins-small',
    category: 'extras',
    slot: 'fins',
    name: 'Small Fins',
    groupTitle: 'Fins',
    massKg: 180,
    spec: 'Light stability',
  },
  {
    id: 'fins-large',
    category: 'extras',
    slot: 'fins',
    name: 'Large Fins',
    groupTitle: 'Fins',
    massKg: 360,
    spec: 'Heavy stability',
  },
  {
    id: 'payload-satellite',
    category: 'extras',
    slot: 'payload',
    payloadMassKg: 1500,
    name: 'Satellite',
    groupTitle: 'Payload',
    massKg: 1500,
    spec: '1,500 kg orbit sat',
  },
  {
    id: 'payload-science',
    category: 'extras',
    slot: 'payload',
    payloadMassKg: 4500,
    name: 'Scientific Probe',
    groupTitle: 'Payload',
    massKg: 4500,
    spec: '4,500 kg sensors',
  },
  {
    id: 'payload-cargo',
    category: 'extras',
    slot: 'payload',
    payloadMassKg: 12000,
    name: 'Cargo Pod',
    groupTitle: 'Payload',
    massKg: 12000,
    spec: '12,000 kg supplies',
  },
];

export const DEFAULT_ASSEMBLY_STATE = {
  name: DEFAULT_ROCKET_CONFIG.name,
  color: '#fb923c',
  stages: 2,
  noseId: 'nose-standard',
  payloadId: 'payload-science',
  bodyId: 'body-medium',
  fuelTankId: 'fuel-medium',
  engineId: 'engine-medium',
  boosterId: 'booster-side',
  finsId: 'fins-small',
};

export const EMPTY_ASSEMBLY_STATE = {
  name: 'New Rocket',
  color: '#38bdf8',
  stages: 1,
  noseId: null,
  payloadId: null,
  bodyId: null,
  fuelTankId: null,
  engineId: null,
  boosterId: null,
  finsId: null,
};

export function findPartById(partId) {
  return ROCKET_PARTS_LIBRARY.find((p) => p.id === partId) || null;
}

/**
 * Validates compatibility before snapping a part into the rocket assembly.
 */
export function validatePartPlacement(assembly, part, targetSlot = null) {
  if (!part) return { allowed: false, reason: 'Unknown rocket part.' };

  if (targetSlot && targetSlot !== part.slot) {
    return {
      allowed: false,
      reason: `${part.name} belongs in the ${part.slot} zone, not the ${targetSlot} slot!`,
    };
  }

  if (part.slot === 'payload' && !assembly.bodyId) {
    return {
      allowed: false,
      reason: 'Add a Rocket Body first so your Payload has a strong frame to sit on!',
    };
  }

  if (part.slot === 'booster' && !assembly.bodyId) {
    return {
      allowed: false,
      reason: 'Attach a Main Body Stage before adding Side Boosters!',
    };
  }

  if (part.slot === 'fins' && !assembly.bodyId) {
    return {
      allowed: false,
      reason: 'Attach a Main Body Stage before snapping on Stabilizer Fins!',
    };
  }

  if (part.slot === 'fuelTank' && assembly.bodyId) {
    const bodyPart = findPartById(assembly.bodyId);
    if (bodyPart && part.fuelCapacityKg > bodyPart.maxFuelCapacityKg) {
      return {
        allowed: false,
        reason: `${part.name} fuel tank (${part.fuelCapacityKg.toLocaleString()} kg) is too large for the ${bodyPart.name} body (max ${bodyPart.maxFuelCapacityKg.toLocaleString()} kg). Upgrade to a bigger body!`,
      };
    }
  }

  return { allowed: true, reason: '' };
}

/**
 * Converts the visual drag-and-drop assembly into a standard RocketConfig
 * compatible with rocketPhysics.js and /api/kid/experiments.
 */
export function assemblyToRocketConfig(assembly) {
  const bodyPart = findPartById(assembly.bodyId);
  const enginePart = findPartById(assembly.engineId);
  const fuelPart = findPartById(assembly.fuelTankId);
  const payloadPart = findPartById(assembly.payloadId);
  const boosterPart = findPartById(assembly.boosterId);

  const baseThrust = enginePart?.thrustKn || 0;
  const boosterThrust = boosterPart?.bonusThrustKn || 0;

  return {
    name: assembly.name || 'My Space Rocket',
    color: assembly.color || '#fb923c',
    bodyTypeId: bodyPart?.bodyTypeId || 'medium-explorer',
    engineTypeId: enginePart?.engineTypeId || 'kerolox-main',
    engineThrustKn: baseThrust + boosterThrust,
    fuelCapacityKg: fuelPart?.fuelCapacityKg || 0,
    fuelTypeId: fuelPart?.fuelTypeId || 'kerolox',
    stages: assembly.stages || 1,
    payloadMassKg: payloadPart?.payloadMassKg || 0,
    assembly: { ...assembly },
  };
}

/**
 * Reconstructs visual assembly from a saved backend rocket record.
 */
export function rocketConfigToAssembly(config) {
  if (config?.assembly && typeof config.assembly === 'object') {
    return { ...DEFAULT_ASSEMBLY_STATE, ...config.assembly, name: config.name, color: config.color, stages: config.stages || 2 };
  }

  const matchedBody =
    ROCKET_PARTS_LIBRARY.find((p) => p.slot === 'body' && p.bodyTypeId === config?.bodyTypeId) ||
    findPartById('body-medium');
  const matchedEngine =
    ROCKET_PARTS_LIBRARY.find((p) => p.slot === 'engine' && p.engineTypeId === config?.engineTypeId) ||
    findPartById('engine-medium');

  const fuelKg = Number(config?.fuelCapacityKg || 95000);
  const matchedFuel =
    fuelKg <= 35000
      ? findPartById('fuel-small')
      : fuelKg <= 120000
        ? findPartById('fuel-medium')
        : findPartById('fuel-large');

  const payloadKg = Number(config?.payloadMassKg || 4500);
  const matchedPayload =
    payloadKg <= 2000
      ? findPartById('payload-satellite')
      : payloadKg <= 7000
        ? findPartById('payload-science')
        : findPartById('payload-cargo');

  return {
    name: config?.name || DEFAULT_ROCKET_CONFIG.name,
    color: config?.color || '#fb923c',
    stages: Number(config?.stages || 2),
    noseId: 'nose-standard',
    payloadId: matchedPayload.id,
    bodyId: matchedBody.id,
    fuelTankId: matchedFuel.id,
    engineId: matchedEngine.id,
    boosterId: 'booster-side',
    finsId: 'fins-small',
  };
}

