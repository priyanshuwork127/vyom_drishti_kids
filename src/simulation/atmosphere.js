export const EARTH_RADIUS_M = 6_371_000;
export const EARTH_MASS_KG = 5.9722e24;
export const STANDARD_GRAVITY = 9.80665;

export function atmosphericDensity(altitudeM) {
  const h = Math.max(0, Number.isFinite(altitudeM) ? altitudeM : 0);
  const scaleHeightM = 8500;
  return 1.225 * Math.exp(-h / scaleHeightM);
}

export function altitudeGravity(altitudeM) {
  const h = Math.max(0, Number.isFinite(altitudeM) ? altitudeM : 0);
  const gm = 6.67430e-11 * EARTH_MASS_KG;
  return gm / ((EARTH_RADIUS_M + h) ** 2);
}

export function atmosphericDrag({ density, dragCoefficient = 0.75, referenceAreaM2 = 10, velocityMs = 0 }) {
  const rho = Math.max(0, density);
  const cd = Math.max(0, dragCoefficient);
  const area = Math.max(0, referenceAreaM2);
  const speed = Math.abs(Number.isFinite(velocityMs) ? velocityMs : 0);
  return 0.5 * rho * cd * area * speed * speed;
}
