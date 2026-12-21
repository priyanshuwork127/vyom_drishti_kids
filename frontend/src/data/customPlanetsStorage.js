import { calculateSurfaceGravity } from '../simulation/gravity.js';
import {
  AU_IN_METERS,
  calculateCircularOrbitalPeriod,
  SECONDS_PER_DAY,
} from '../simulation/orbitalMechanics.js';

export const CUSTOM_PLANETS_STORAGE_KEY = 'vyom_drishti_custom_planets_v1';

export const CUSTOM_PLANET_COLORS = [
  { name: 'Cosmic Cyan', hex: '#22d3ee' },
  { name: 'Electric Blue', hex: '#3b82f6' },
  { name: 'Coral Pink', hex: '#fb7185' },
  { name: 'Sunny Gold', hex: '#facc15' },
  { name: 'Nebula Purple', hex: '#a855f7' },
  { name: 'Mint Emerald', hex: '#2dd4bf' },
  { name: 'Tangerine', hex: '#fb923c' },
  { name: 'Silver Moon', hex: '#cbd5e1' },
];

export const DEFAULT_CUSTOM_PLANET_FORM = {
  name: 'Astra-9',
  color: '#22d3ee',
  massKg: '5.9722e24',
  radiusKm: '6371',
  distanceKm: '149600000',
  velocityKmPerSec: '29.78',
};

function adjustHexColor(hex, factor) {
  const clean = /^#[0-9a-fA-F]{6}$/.test(hex) ? hex : '#22d3ee';
  const r = parseInt(clean.slice(1, 3), 16);
  const g = parseInt(clean.slice(3, 5), 16);
  const b = parseInt(clean.slice(5, 7), 16);

  const clampByte = (val) => Math.max(0, Math.min(255, Math.round(val)));
  const nr = factor >= 1 ? r + (255 - r) * (factor - 1) : r * factor;
  const ng = factor >= 1 ? g + (255 - g) * (factor - 1) : g * factor;
  const nb = factor >= 1 ? b + (255 - b) * (factor - 1) : b * factor;

  return `#${clampByte(nr).toString(16).padStart(2, '0')}${clampByte(ng)
    .toString(16)
    .padStart(2, '0')}${clampByte(nb).toString(16).padStart(2, '0')}`;
}

function hexToGlowRgba(hex) {
  const clean = /^#[0-9a-fA-F]{6}$/.test(hex) ? hex : '#22d3ee';
  const r = parseInt(clean.slice(1, 3), 16);
  const g = parseInt(clean.slice(3, 5), 16);
  const b = parseInt(clean.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, 0.5)`;
}

export function validateCustomPlanetInput(formValues) {
  const errors = {};
  const trimmedName = String(formValues.name ?? '').trim();

  if (!trimmedName) {
    errors.name = 'Please give your planet a name.';
  } else if (trimmedName.length > 28) {
    errors.name = 'Please keep the name under 28 characters.';
  }

  const color = /^#[0-9a-fA-F]{6}$/.test(String(formValues.color ?? ''))
    ? formValues.color
    : '';
  if (!color) {
    errors.color = 'Please choose a valid planet colour.';
  }

  const massKg = Number(formValues.massKg);
  if (!Number.isFinite(massKg) || massKg < 1e20 || massKg > 1e29) {
    errors.massKg = 'Enter a valid mass between 1e20 kg and 1e29 kg.';
  }

  const radiusKm = Number(formValues.radiusKm);
  if (!Number.isFinite(radiusKm) || radiusKm < 500 || radiusKm > 200000) {
    errors.radiusKm = 'Enter a radius between 500 km and 200,000 km.';
  }

  const distanceKm = Number(formValues.distanceKm);
  if (!Number.isFinite(distanceKm) || distanceKm < 20000000 || distanceKm > 6000000000) {
    errors.distanceKm = 'Enter a distance between 20,000,000 km and 6,000,000,000 km.';
  }

  const velocityKmPerSec = Number(formValues.velocityKmPerSec);
  if (!Number.isFinite(velocityKmPerSec) || velocityKmPerSec < 1 || velocityKmPerSec > 150) {
    errors.velocityKmPerSec = 'Enter an initial velocity between 1 km/s and 150 km/s.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    parsed: {
      name: trimmedName,
      color: color || '#22d3ee',
      massKg,
      radiusKm,
      distanceKm,
      velocityKmPerSec,
    },
  };
}

export function buildCustomPlanetObject({
  id,
  name,
  color,
  massKg,
  radiusKm,
  distanceKm,
  velocityKmPerSec,
}) {
  const radiusM = radiusKm * 1000;
  const distanceM = distanceKm * 1000;
  const initialVelocityMs = velocityKmPerSec * 1000;
  const diameterKm = radiusKm * 2;
  const distanceMillionKm = distanceKm / 1e6;
  const distanceAu = distanceM / AU_IN_METERS;

  const gravityMs2 = calculateSurfaceGravity(massKg, radiusM);
  const orbitalPeriodDays = calculateCircularOrbitalPeriod(distanceM) / SECONDS_PER_DAY;

  const safeColor = /^#[0-9a-fA-F]{6}$/.test(color) ? color : '#22d3ee';

  return {
    id: id || `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    isCustom: true,
    order: 'Custom',
    name,
    type: 'Custom Planet',
    tagline: 'Your own custom world in the Vyom Drishti sandbox',
    description: `${name} is a custom planet you created! Adjust its sliders or compare it with real planets to see how gravity and orbits behave.`,
    funFact: `At ${distanceAu.toFixed(2)} AU from the Sun with a radius of ${Math.round(radiusKm).toLocaleString()} km, ${name} obeys the same gravity and orbital physics as every real planet!`,
    customInput: {
      name,
      color: safeColor,
      massKg,
      radiusKm,
      distanceKm,
      velocityKmPerSec,
    },
    metrics: {
      massKg,
      diameterKm,
      diameterDisplay: `${Math.round(diameterKm).toLocaleString()} km`,
      gravityMs2,
      gravityDisplay: `${gravityMs2.toFixed(2)} m/s²`,
      distanceMillionKm,
      distanceAu,
      distanceDisplay: `${distanceMillionKm.toFixed(1)} million km (${distanceAu.toFixed(2)} AU)`,
      orbitalPeriodDays,
      orbitalPeriodDisplay:
        orbitalPeriodDays < 730
          ? `${orbitalPeriodDays.toFixed(1)} Earth days`
          : `${(orbitalPeriodDays / 365.25).toFixed(2)} Earth years`,
      initialVelocityMs,
      rotationPeriodHours: 24,
      rotationPeriodDisplay: '24.0 hours (default)',
      rotationDirection: 'prograde',
    },
    visual: {
      isCustom: true,
      baseColor: safeColor,
      bandColor: adjustHexColor(safeColor, 0.72),
      highlightColor: adjustHexColor(safeColor, 1.45),
      glowColor: hexToGlowRgba(safeColor),
      illustrativeSizePx: Math.max(145, Math.min(200, Math.round(145 + (radiusKm / 70000) * 55))),
      hasRings: false,
      axialTiltDeg: 15,
      spinVisualRate: 1,
      moonsCount: 0,
    },
  };
}

function getStorageKey(userId) {
  return userId ? `${CUSTOM_PLANETS_STORAGE_KEY}_${String(userId)}` : CUSTOM_PLANETS_STORAGE_KEY;
}

export function loadCustomPlanets(userId = null) {
  if (typeof window === 'undefined' || !window.localStorage) {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(getStorageKey(userId));
    if (!raw) return [];
    const parsedList = JSON.parse(raw);
    if (!Array.isArray(parsedList)) return [];

    const validPlanets = [];
    for (const item of parsedList) {
      const source = item?.customInput || item;
      const check = validateCustomPlanetInput(source);
      if (check.isValid) {
        validPlanets.push(
          buildCustomPlanetObject({
            id: typeof item?.id === 'string' && item.id.startsWith('custom-') ? item.id : undefined,
            ...check.parsed,
          })
        );
      }
    }
    return validPlanets;
  } catch {
    return [];
  }
}

export function saveCustomPlanets(customPlanets, userId = null) {
  if (typeof window === 'undefined' || !window.localStorage) {
    return false;
  }

  try {
    const serializable = customPlanets.map((planet) => ({
      id: planet.id,
      customInput: planet.customInput,
    }));
    window.localStorage.setItem(
      getStorageKey(userId),
      JSON.stringify(serializable)
    );
    return true;
  } catch {
    return false;
  }
}

