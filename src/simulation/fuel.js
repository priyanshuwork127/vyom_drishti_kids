const I_SP_BY_FUEL = {
  kerolox: 320,
  hydrolox: 445,
  methalox: 380,
  'solid-composite': 280,
};

export function getSpecificImpulse(config) {
  return I_SP_BY_FUEL[config?.fuelTypeId] || 300;
}

export function calculateFuelFlowRateKgPerSecond(thrustN, specificImpulseS, gravityMs2 = 9.80665) {
  if (!Number.isFinite(thrustN) || thrustN <= 0 || !Number.isFinite(specificImpulseS) || specificImpulseS <= 0) {
    return 0;
  }
  return thrustN / (specificImpulseS * Math.max(1, gravityMs2));
}
