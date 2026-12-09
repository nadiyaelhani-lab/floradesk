export let plants = [];

export function setPlants(list) {
  plants = list;
}

export function addPlant(plant) {
  plants.push(plant);
}

export function updatePlant(plant) {
  const index = plants.findIndex(item => item.id === plant.id);

  if (index !== -1) {
    plants[index] = plant;
  }
}

export function removePlant(id) {
  plants = plants.filter(plant => plant.id !== id);
}

// Chercher par nom commun ou scientifique, puis garder la catégorie choisie.
export function findPlants(search, category, sort) {
  const query = search.trim().toLowerCase();
  const results = [];
  for (const plant of plants) {
    const names = plant.name + ' ' + (plant.scientificName || '');
    const matchesName = names.toLowerCase().includes(query);
    const matchesCategory = category === '' || plant.category === category;
    if (matchesName && matchesCategory) {
      results.push(plant);
    }
  }

  // Chaque choix du menu correspond à un ordre.
  switch (sort) {
    case 'price-asc':
      return results.sort((a, b) => a.price - b.price);
    case 'price-desc':
      return results.sort((a, b) => b.price - a.price);
    case 'quantity-asc':
      return results.sort((a, b) => a.quantity - b.quantity);
    case 'quantity-desc':
      return results.sort((a, b) => b.quantity - a.quantity);
    case 'name-desc':
      return results.sort((a, b) => b.name.localeCompare(a.name, 'fr'));
    default:
      return results.sort((a, b) => a.name.localeCompare(b.name, 'fr'));
  }
}
