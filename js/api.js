export async function fetchPlants() {
  const response = await fetch('./plants.json');

  if (!response.ok) {
    throw new Error('Impossible de charger plants.json.');
  }

  const data = await response.json();

  if (!Array.isArray(data.plants)) {
    throw new Error('Format de l’inventaire invalide.');
  }

  return data.plants;
}

export async function findCity(name) {
  const url = new URL('https://geocoding-api.open-meteo.com/v1/search');
  url.searchParams.set('name', name);
  url.searchParams.set('language', 'fr');
  url.searchParams.set('count', '1');

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error('Recherche de ville indisponible.');
  }

  const data = await response.json();
  return data.results?.[0] ?? null;
}
