export const ROCKET_BODY_TYPES = [
  {
    id: 'light-scout',
    name: 'Light Scout',
    description: 'Slim and lightweight frame built for small satellites.',
    baseDryMassKg: 4200,
    stageStructureMassKg: 1400,
    maxPayloadKg: 2500,
    maxFuelCapacityKg: 35000,
  },
  {
    id: 'medium-explorer',
    name: 'Medium Explorer',
    description: 'Balanced frame ideal for weather and navigation missions.',
    baseDryMassKg: 11500,
    stageStructureMassKg: 3500,
    maxPayloadKg: 10000,
    maxFuelCapacityKg: 120000,
  },
  {
    id: 'heavy-lifter',
    name: 'Heavy Lifter',
    description: 'Wide heavy frame with side boosters for big space cargo.',
    baseDryMassKg: 26000,
    stageStructureMassKg: 8000,
    maxPayloadKg: 28000,
    maxFuelCapacityKg: 320000,
  },
];

export const ROCKET_ENGINE_TYPES = [
  {
    id: 'solid-booster',
    name: 'Spark Solid Booster',
    description: 'Simple high-kick solid booster nozzle.',
    defaultThrustKn: 550,
    minThrustKn: 100,
    maxThrustKn: 2000,
    engineMassKg: 950,
    nozzleGlow: '#facc15',
  },
  {
    id: 'kerolox-main',
    name: 'Kerolox Lifter',
    description: 'Twin-nozzle liquid engine great for Earth liftoff.',
    defaultThrustKn: 1650,
    minThrustKn: 200,
    maxThrustKn: 5500,
    engineMassKg: 1850,
    nozzleGlow: '#fb923c',
  },
  {
    id: 'hydrolox-cryo',
    name: 'Cryo Hydrolox',
    description: 'Super-efficient deep-blue cryogenic hydrogen engine.',
    defaultThrustKn: 2200,
    minThrustKn: 250,
    maxThrustKn: 6500,
    engineMassKg: 2400,
    nozzleGlow: '#38bdf8',
  },
  {
    id: 'methalox-next',
    name: 'Methalox Cluster',
    description: 'Triple-nozzle modern methane cluster for heavy payloads.',
    defaultThrustKn: 4400,
    minThrustKn: 400,
    maxThrustKn: 9000,
    engineMassKg: 2900,
    nozzleGlow: '#c084fc',
  },
];

export const ROCKET_FUEL_TYPES = [
  {
    id: 'kerolox',
    name: 'Kerolox (Kerosene + LOX)',
    description: 'Dense liquid fuel used for strong liftoff thrust.',
    color: '#fb923c',
  },
  {
    id: 'hydrolox',
    name: 'Hydrolox (Hydrogen + LOX)',
    description: 'Ultra-light, high-efficiency cryogenic propellant.',
    color: '#38bdf8',
  },
  {
    id: 'methalox',
    name: 'Methalox (Methane + LOX)',
    description: 'Clean-burning modern rocket propellant.',
    color: '#a855f7',
  },
  {
    id: 'solid-composite',
    name: 'Solid Propellant',
    description: 'Pre-packed solid fuel grain for quick-ignition boosters.',
    color: '#facc15',
  },
];

export const ROCKET_COLORS = [
  { name: 'Cosmic Cyan', hex: '#22d3ee' },
  { name: 'Electric Blue', hex: '#3b82f6' },
  { name: 'Coral Red', hex: '#fb7185' },
  { name: 'Sunny Gold', hex: '#facc15' },
  { name: 'Nebula Purple', hex: '#a855f7' },
  { name: 'Mint Emerald', hex: '#2dd4bf' },
  { name: 'Tangerine', hex: '#fb923c' },
  { name: 'Starlight White', hex: '#e2e8f0' },
];

export const DEFAULT_ROCKET_CONFIG = {
  name: 'Vyom Explorer-1',
  color: '#22d3ee',
  bodyTypeId: 'medium-explorer',
  engineTypeId: 'kerolox-main',
  engineThrustKn: 1650,
  fuelCapacityKg: 95000,
  fuelTypeId: 'kerolox',
  stages: 2,
  payloadMassKg: 4500,
};

export const ROCKET_PRESETS = [
  {
    id: 'preset-cubesat',
    label: 'CubeSat Scout',
    config: {
      name: 'CubeSat Scout',
      color: '#fb7185',
      bodyTypeId: 'light-scout',
      engineTypeId: 'kerolox-main',
      engineThrustKn: 850,
      fuelCapacityKg: 28000,
      fuelTypeId: 'kerolox',
      stages: 2,
      payloadMassKg: 800,
    },
  },
  {
    id: 'preset-weather',
    label: 'Weather Launcher',
    config: { ...DEFAULT_ROCKET_CONFIG },
  },
  {
    id: 'preset-heavy',
    label: 'Heavy Cargo',
    config: {
      name: 'Heavy Cargo Titan',
      color: '#3b82f6',
      bodyTypeId: 'heavy-lifter',
      engineTypeId: 'methalox-next',
      engineThrustKn: 4400,
      fuelCapacityKg: 250000,
      fuelTypeId: 'methalox',
      stages: 3,
      payloadMassKg: 18000,
    },
  },
  {
    id: 'preset-low-twr',
    label: 'Low Thrust Test',
    config: {
      name: 'Low-TWR Tester',
      color: '#facc15',
      bodyTypeId: 'medium-explorer',
      engineTypeId: 'solid-booster',
      engineThrustKn: 550,
      fuelCapacityKg: 85000,
      fuelTypeId: 'solid-composite',
      stages: 2,
      payloadMassKg: 3500,
    },
  },
];

