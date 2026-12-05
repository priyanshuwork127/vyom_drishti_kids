export const EARTH_RADIUS_KM = 6371;

export const SATELLITE_SIMULATION_SPEEDS = [
  { id: '1x', label: '1x', multiplier: 1 },
  { id: '2x', label: '2x', multiplier: 2 },
  { id: '5x', label: '5x', multiplier: 5 },
  { id: '10x', label: '10x', multiplier: 10 },
];

/**
 * Illustrative sample dataset structured for easy replacement by an Express API later.
 * All orbital positions and time-series points generated from this dataset are SIMULATED DATA.
 */
export const SATELLITES_DATA = [
  {
    id: 'iss',
    name: 'ISS (International Space Station)',
    shortName: 'ISS',
    type: 'Space Station',
    shortDescription: 'A giant flying science lab where astronauts live and work above Earth.',
    missionPurpose:
      'Astronauts aboard the ISS test how plants grow, water floats, and materials behave in microgravity while taking amazing photos of Earth.',
    metrics: {
      altitudeKm: 408,
      altitudeVariationKm: 6,
      inclinationDeg: 51.6,
      orbitalPeriodMin: 92.7,
    },
    simulation: {
      baseSimMinutesPerSec: 2.2,
      visualOrbitRadiusX: 98,
      visualOrbitRadiusY: 84,
      orbitTiltDeg: -14,
      accentColor: '#facc15',
      secondaryColor: '#38bdf8',
      iconKind: 'station',
    },
  },
  {
    id: 'weather',
    name: 'Weather Satellite',
    shortName: 'Weather Sat',
    type: 'Earth Observation',
    shortDescription: 'Watches swirling clouds, storms, and oceans to help predict daily weather.',
    missionPurpose:
      'Scans Earth from pole to pole to track hurricanes, rain clouds, and ocean temperatures so forecasters can keep communities safe.',
    metrics: {
      altitudeKm: 850,
      altitudeVariationKm: 18,
      inclinationDeg: 98.8,
      orbitalPeriodMin: 101.9,
    },
    simulation: {
      baseSimMinutesPerSec: 2.4,
      visualOrbitRadiusX: 118,
      visualOrbitRadiusY: 102,
      orbitTiltDeg: 28,
      accentColor: '#22d3ee',
      secondaryColor: '#60a5fa',
      iconKind: 'weather',
    },
  },
  {
    id: 'communication',
    name: 'Communication Satellite',
    shortName: 'Comms Sat',
    type: 'Telecommunications',
    shortDescription: 'Relays television, internet, and emergency signals across huge distances.',
    missionPurpose:
      'Orbits high above the equator at a pace matching Earth’s spin, letting dishes on the ground beam messages and video across continents.',
    metrics: {
      altitudeKm: 35786,
      altitudeVariationKm: 45,
      inclinationDeg: 0.1,
      orbitalPeriodMin: 1436,
    },
    simulation: {
      baseSimMinutesPerSec: 32,
      visualOrbitRadiusX: 162,
      visualOrbitRadiusY: 136,
      orbitTiltDeg: 2,
      accentColor: '#c084fc',
      secondaryColor: '#f472b6',
      iconKind: 'comms',
    },
  },
  {
    id: 'navigation',
    name: 'Navigation Satellite',
    shortName: 'Nav Sat',
    type: 'Global Navigation',
    shortDescription: 'Sends steady timing signals so airplanes, ships, and maps find their way.',
    missionPurpose:
      'Broadcasts precise atomic-clock timing signals from medium Earth orbit so GPS receivers on Earth can pinpoint their location.',
    metrics: {
      altitudeKm: 20200,
      altitudeVariationKm: 85,
      inclinationDeg: 55.0,
      orbitalPeriodMin: 718,
    },
    simulation: {
      baseSimMinutesPerSec: 16,
      visualOrbitRadiusX: 140,
      visualOrbitRadiusY: 118,
      orbitTiltDeg: -24,
      accentColor: '#2dd4bf',
      secondaryColor: '#fde047',
      iconKind: 'nav',
    },
  },
];
