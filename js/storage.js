export function readSaved(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function saveValue(key, value) {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

function isPlant(plant) {
  return plant && typeof plant.name === 'string'
    && typeof plant.id === 'string' && typeof plant.category === 'string'
    && Number.isFinite(plant.quantity) && Number.isFinite(plant.price);
}

export function readInventory() {
  try {
    const list = JSON.parse(readSaved('floradesk.inventory'));
    if (Array.isArray(list) && list.every(isPlant)) {
      return list;
    }
  } catch {
    // Si la sauvegarde est illisible, on repart de plants.json.
  }
  return null;
}

export function saveInventory(list) {
  return saveValue('floradesk.inventory', JSON.stringify(list));
}
