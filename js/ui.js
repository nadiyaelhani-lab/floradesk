import { plants } from './state.js';

const plantList = document.querySelector('#plant-list');
const inventoryStatus = document.querySelector('#inventory-status');
const referenceCount = document.querySelector('#reference-count');
const unitCount = document.querySelector('#unit-count');
const stockValue = document.querySelector('#stock-value');
const categoryFilter = document.querySelector('#category-filter');
const moreButton = document.querySelector('#show-more');

const numberFormat = new Intl.NumberFormat('fr-MA', {
  maximumFractionDigits: 2
});

function createText(tag, value) {
  const element = document.createElement(tag);
  element.textContent = value;
  return element;
}

function makeCard(plant, onEdit, onDelete) {
  const card = document.createElement('article');
  if (plant.image) {
    const image = document.createElement('img');
    image.alt = '';
    image.addEventListener('error', () => image.remove());
    image.src = plant.image;
    card.append(image);
  }

  card.append(createText('h3', plant.name));

  if (plant.scientificName) {
    card.append(createText('p', plant.scientificName));
  }

  card.append(
    createText('p', plant.category),
    createText('p', `Exposition : ${plant.exposition}`),
    createText('p', `Arrosage : ${plant.watering}`),
    createText('p', `${numberFormat.format(plant.quantity)} en stock · ${numberFormat.format(plant.price)} DH`)
  );

  if (plant.quantity <= 5) {
    const badge = createText('p', 'Stock critique');
    badge.className = 'badge';
    card.append(badge);
  }

  const editButton = createText('button', 'Modifier');
  editButton.type = 'button';
  editButton.setAttribute('aria-label', `Modifier ${plant.name}`);
  editButton.addEventListener('click', () => onEdit(plant));
  const deleteButton = createText('button', 'Supprimer');
  deleteButton.type = 'button';
  deleteButton.setAttribute('aria-label', `Supprimer ${plant.name}`);
  deleteButton.addEventListener('click', () => confirmDelete(plant, card, deleteButton, onDelete));
  card.append(editButton, deleteButton);

  return card;
}

function showTotals() {
  const quantity = plants.reduce((total, plant) => total + plant.quantity, 0);
  const value = plants.reduce((total, plant) => total + plant.quantity * plant.price, 0);

  referenceCount.textContent = numberFormat.format(plants.length);
  unitCount.textContent = numberFormat.format(quantity);
  stockValue.textContent = numberFormat.format(value);
}

export function fillCategories() {
  const selected = categoryFilter.value;
  const categories = [];

  for (const plant of plants) {
    if (!categories.includes(plant.category)) {
      categories.push(plant.category);
    }
  }

  categoryFilter.replaceChildren(new Option('Toutes les catégories', ''));

  for (const category of categories.sort()) {
    categoryFilter.add(new Option(category, category));
  }

  if (categories.includes(selected)) {
    categoryFilter.value = selected;
  }
}

export function renderPlants(results, limit, onEdit, onDelete) {
  const visible = results.slice(0, limit);
  plantList.replaceChildren();

  visible.forEach(plant => {
    plantList.appendChild(makeCard(plant, onEdit, onDelete));
  });
  // Cacher « Voir plus » quand toutes les plantes trouvées sont affichées.
  moreButton.hidden = limit >= results.length;

  if (!plants.length) {
    inventoryStatus.textContent = 'L’inventaire est vide.';
  } else if (!results.length) {
    inventoryStatus.textContent = 'Aucune plante ne correspond à votre recherche.';
  } else {
    inventoryStatus.textContent = `${visible.length} sur ${results.length} résultats · ${plants.length} plantes au total`;
  }

  showTotals();
}

function confirmDelete(plant, card, deleteButton, onDelete) {
  const question = `Supprimer ${plant.name} de l’inventaire ?`;
  const confirmation = document.createElement('div');
  confirmation.setAttribute('role', 'group');
  confirmation.setAttribute('aria-label', question);

  const confirmButton = createText('button', 'Confirmer');
  confirmButton.type = 'button';
  confirmButton.addEventListener('click', () => onDelete(plant));

  const keepButton = createText('button', 'Annuler');
  keepButton.type = 'button';
  keepButton.addEventListener('click', () => {
    confirmation.remove();
    deleteButton.hidden = false;
    deleteButton.focus();
  });

  confirmation.append(createText('p', question), confirmButton, keepButton);
  card.append(confirmation);
  deleteButton.hidden = true;
  keepButton.focus();
}
