export const GRAVITATIONAL_CONSTANT = 6.6743e-11; // m³ · kg⁻¹ · s⁻²
export const EARTH_STANDARD_GRAVITY = 9.80665; // m/s²
export const REFERENCE_PERSON_MASS_KG = 60; // kg

/**
 * Surface gravitational acceleration using Newton's law of universal gravitation:
 * g = G * M / R²
 */
export function calculateSurfaceGravity(massKg, radiusM) {
  if (!Number.isFinite(massKg) || !Number.isFinite(radiusM) || radiusM <= 0 || massKg < 0) {
    return 0;
  }
  return (GRAVITATIONAL_CONSTANT * massKg) / (radiusM * radiusM);
}

/**
 * Weight force in Newtons: W = m * g
 * Keeps object mass (kg) strictly distinct from gravitational weight (N).
 */
export function calculateWeightNewtons(objectMassKg, surfaceGravityMs2) {
  if (!Number.isFinite(objectMassKg) || !Number.isFinite(surfaceGravityMs2)) {
    return 0;
  }
  return objectMassKg * surfaceGravityMs2;
}

/**
 * Ratio of surface gravity relative to Earth's standard gravity (g / g_Earth).
 */
export function calculateEarthRelativeGravity(surfaceGravityMs2) {
  return surfaceGravityMs2 / EARTH_STANDARD_GRAVITY;
}

/**
 * Full gravity experiment evaluation in SI units.
 */
export function evaluateGravityExperiment({
  massKg,
  radiusM,
  personMassKg = REFERENCE_PERSON_MASS_KG,
}) {
  const gravityMs2 = calculateSurfaceGravity(massKg, radiusM);
  const weightNewtons = calculateWeightNewtons(personMassKg, gravityMs2);
  const earthRelativeG = calculateEarthRelativeGravity(gravityMs2);
  // How heavy that 60 kg person's weight would feel on Earth (W / g_Earth), shown separately from mass
  const earthEquivalentFeelKg = weightNewtons / EARTH_STANDARD_GRAVITY;

  return {
    massKg,
    radiusM,
    gravityMs2,
    earthRelativeG,
    personMassKg,
    weightNewtons,
    earthEquivalentFeelKg,
  };
}

