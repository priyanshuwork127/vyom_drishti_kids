import { SATELLITES_DATA } from '../data/satellitesData';

/**
 * Service layer for Satellite Lab data.
 * Currently resolves from the static illustrative dataset; ready to swap with
 * an Express API endpoint (e.g., fetch(`${API_BASE_URL}/api/satellites`)).
 */
export async function fetchSatellites() {
  return SATELLITES_DATA;
}

export async function fetchSatelliteById(satelliteId) {
  return SATELLITES_DATA.find((sat) => sat.id === satelliteId) || SATELLITES_DATA[0];
}

export function getInitialSatellites() {
  return SATELLITES_DATA;
}
