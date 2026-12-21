import { SATELLITES_DATA } from '../data/satellitesData';
import { fetchSpaceCatalog } from './spaceCatalogService';

/**
 * Service layer for Satellite Lab data.
 * Shared satellite configuration is loaded from the active space catalog.
 */
export async function fetchSatellites() {
  return fetchSpaceCatalog('satellite');
}

export async function fetchSatelliteById(satelliteId) {
  const satellites = await fetchSatellites();
  return satellites.find((sat) => sat.id === satelliteId) || satellites[0] || null;
}

export function getInitialSatellites() {
  return SATELLITES_DATA;
}
