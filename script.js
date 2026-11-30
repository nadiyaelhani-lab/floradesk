const plantList = document.querySelector('#plant-list');
const inventoryStatus = document.querySelector('#inventory-status');
const referenceCount = document.querySelector('#reference-count');
const unitCount = document.querySelector('#unit-count');
const stockValue = document.querySelector('#stock-value');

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

function renderInventory() {
  plantList.replaceChildren(...plants.map(createPlantCard));
  inventoryStatus.textContent = plants.length
    ? `${plants.length} plantes`
    : 'L’inventaire est vide.';
  renderSummary();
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
    renderInventory();
  } catch (error) {
    inventoryStatus.textContent = 'Impossible de charger l’inventaire. Rechargez la page pour réessayer.';
    console.error(error);
  }
}

loadInventory();
