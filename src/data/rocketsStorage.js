import { DEFAULT_ROCKET_CONFIG } from './rocketsData.js';
import { validateRocketConfig } from '../simulation/rocketPhysics.js';

export const SAVED_ROCKETS_STORAGE_KEY = 'vyom_drishti_saved_rockets_v1';

export function normalizeRocketConfig(rawConfig) {
  return {
    name: String(rawConfig?.name ?? DEFAULT_ROCKET_CONFIG.name).trim(),
    color: /^#[0-9a-fA-F]{6}$/.test(String(rawConfig?.color ?? ''))
      ? rawConfig.color
      : DEFAULT_ROCKET_CONFIG.color,
    bodyTypeId: String(rawConfig?.bodyTypeId ?? DEFAULT_ROCKET_CONFIG.bodyTypeId),
    engineTypeId: String(rawConfig?.engineTypeId ?? DEFAULT_ROCKET_CONFIG.engineTypeId),
    engineThrustKn: Number(rawConfig?.engineThrustKn ?? DEFAULT_ROCKET_CONFIG.engineThrustKn),
    fuelCapacityKg: Number(rawConfig?.fuelCapacityKg ?? DEFAULT_ROCKET_CONFIG.fuelCapacityKg),
    fuelTypeId: String(rawConfig?.fuelTypeId ?? DEFAULT_ROCKET_CONFIG.fuelTypeId),
    stages: Number(rawConfig?.stages ?? DEFAULT_ROCKET_CONFIG.stages),
    payloadMassKg: Number(rawConfig?.payloadMassKg ?? DEFAULT_ROCKET_CONFIG.payloadMassKg),
    stageConfigs: Array.isArray(rawConfig?.stageConfigs)
      ? rawConfig.stageConfigs.map((stage, index) => ({
          stageNumber: index + 1,
          fuelKg: Number(stage?.fuelKg ?? 0),
          thrustRatio: Number(stage?.thrustRatio ?? 1),
          separationAltitudeM: Number(stage?.separationAltitudeM ?? 0),
        }))
      : [],
  };
}

export function createSavedRocketRecord(config, existingId = null) {
  const normalized = normalizeRocketConfig(config);
  return {
    id: existingId || `rocket-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    updatedAt: new Date().toISOString(),
    config: normalized,
  };
}

export function loadSavedRockets() {
  if (typeof window === 'undefined' || !window.localStorage) {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(SAVED_ROCKETS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    const valid = [];
    for (const item of parsed) {
      const candidate = normalizeRocketConfig(item?.config || item);
      const check = validateRocketConfig(candidate);
      if (check.isValid) {
        valid.push({
          id:
            typeof item?.id === 'string' && item.id.startsWith('rocket-')
              ? item.id
              : `rocket-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          updatedAt: item?.updatedAt || new Date().toISOString(),
          config: candidate,
        });
      }
    }
    return valid;
  } catch {
    return [];
  }
}

export function saveRocketsList(rocketsList) {
  if (typeof window === 'undefined' || !window.localStorage) {
    return false;
  }

  try {
    window.localStorage.setItem(
      SAVED_ROCKETS_STORAGE_KEY,
      JSON.stringify(rocketsList)
    );
    return true;
  } catch {
    return false;
  }
}

