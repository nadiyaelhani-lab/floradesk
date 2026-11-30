const plantList = document.querySelector('#plant-list');
const inventoryStatus = document.querySelector('#inventory-status');
const referenceCount = document.querySelector('#reference-count');
const unitCount = document.querySelector('#unit-count');
const stockValue = document.querySelector('#stock-value');
const searchInput = document.querySelector('#search');
const categoryFilter = document.querySelector('#category-filter');
const sortSelect = document.querySelector('#sort');

const numberFormat = new Intl.NumberFormat('fr-MA', {
  maximumFractionDigits: 2
});

let plants = [];

function plantText(tag, value) {
  const element = document.createElement(tag);
  element.textContent = value;
  return element;
}

function createPlantCard(plant) {
  const card = document.createElement('article');
  card.append(plantText('h3', plant.name));

  if (plant.scientificName) {
    card.append(plantText('p', plant.scientificName));
  }

  card.append(
    plantText('p', plant.category),
    plantText('p', `Exposition : ${plant.exposition}`),
    plantText('p', `Arrosage : ${plant.watering}`),
    plantText('p', `${numberFormat.format(plant.quantity)} en stock · ${numberFormat.format(plant.price)} DH`)
  );

  if (plant.quantity <= 5) {
    const badge = plantText('p', 'Stock critique');
    badge.className = 'badge';
    card.append(badge);
  }

  return card;
}

function renderSummary() {
  const quantity = plants.reduce((total, plant) => total + plant.quantity, 0);
  const value = plants.reduce((total, plant) => total + plant.quantity * plant.price, 0);
  referenceCount.textContent = numberFormat.format(plants.length);
  unitCount.textContent = numberFormat.format(quantity);
  stockValue.textContent = numberFormat.format(value);
}

function normalizeSearch(value) {
  return value.toLocaleLowerCase('fr').normalize('NFD').replace(/\p{M}/gu, '');
}

function visiblePlants() {
  const query = normalizeSearch(searchInput.value.trim());
  const category = categoryFilter.value;
  const [field, order] = sortSelect.value.split('-');
  const direction = order === 'desc' ? -1 : 1;

  return plants.filter(plant => {
    const names = normalizeSearch(`${plant.name} ${plant.scientificName || ''}`);
    return names.includes(query) && (!category || plant.category === category);
  }).sort((first, second) => {
    const comparison = field === 'name'
      ? first.name.localeCompare(second.name, 'fr')
      : first[field] - second[field];
    return direction * comparison;
  });
}

function updateCategories() {
  const selected = categoryFilter.value;
  const categories = [...new Set(plants.map(plant => plant.category))].sort();
  categoryFilter.replaceChildren(new Option('Toutes les catégories', ''));

  for (const category of categories) {
    categoryFilter.add(new Option(category, category));
  }

  if (categories.includes(selected)) {
    categoryFilter.value = selected;
  }
}

function renderInventory() {
  const matches = visiblePlants();
  plantList.replaceChildren(...matches.map(createPlantCard));

  if (!plants.length) {
    inventoryStatus.textContent = 'L’inventaire est vide.';
  } else if (!matches.length) {
    inventoryStatus.textContent = 'Aucune plante ne correspond à votre recherche.';
  } else {
    inventoryStatus.textContent = `${matches.length} sur ${plants.length} plantes`;
  }

  renderSummary();
}

function validatePlantForm(fields) {
  const name = fields.name.trim();
  const quantity = fields.quantity.trim();
  const price = fields.price.trim();
  const image = fields.image.trim();

  if (!/\p{L}/u.test(name)) {
    return 'Le nom commun doit contenir au moins une lettre.';
  }

  if (!fields.category || !fields.exposition) {
    return 'Choisissez une catégorie et une exposition.';
  }

  if (!/^\d+$/.test(quantity) || !Number.isSafeInteger(Number(quantity))) {
    return 'Indiquez une quantité entière et positive ou nulle.';
  }

  if (!/^\d+([.,]\d{1,2})?$/.test(price) ||
      !Number.isSafeInteger(Math.round(Number(price.replace(',', '.')) * 100))) {
    return 'Indiquez un prix positif ou nul, avec deux décimales au maximum.';
  }

  if (image) {
    try {
      const url = new URL(image);

      if (!['http:', 'https:'].includes(url.protocol)) {
        return 'L’URL de l’image doit utiliser HTTP ou HTTPS.';
      }
    } catch {
      return 'Indiquez une URL d’image valide.';
    }
  }

  return '';
}

async function loadInventory() {
  try {
    const response = await fetch('./plants.json');

    if (!response.ok) {
      throw new Error('Impossible de charger plants.json.');
    }

    const data = await response.json();

    if (!Array.isArray(data.plants)) {
      throw new Error('Format de l’inventaire invalide.');
    }

    plants = data.plants;
    inventoryLoaded = true;
    updateCategories();
    renderInventory();
  } catch (error) {
    inventoryStatus.textContent = 'Impossible de charger l’inventaire. Rechargez la page pour réessayer.';
    console.error(error);
  }
}

// Activer les filtres une fois les données disponibles.
searchInput.addEventListener('input', renderLoadedInventory);
categoryFilter.addEventListener('change', renderLoadedInventory);
sortSelect.addEventListener('change', renderLoadedInventory);

let inventoryLoaded = false;

function renderLoadedInventory() {
  if (inventoryLoaded) {
    renderInventory();
  }
}

loadInventory();
