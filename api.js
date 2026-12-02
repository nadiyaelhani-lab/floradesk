async function fetchPlants() {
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
