import { apiRequest } from './apiClient';

export async function fetchSpaceCatalog(kind) {
  const data = await apiRequest(`/api/catalog/${kind}`);
  if (!Array.isArray(data.items)) {
    throw new Error('The server returned an invalid catalog response.');
  }
  return data.items.map((item) => ({
    ...(item.configuration || {}),
    id: item.slug,
    name: item.name || item.configuration?.name,
    description: item.description || item.configuration?.description || '',
  }));
}
