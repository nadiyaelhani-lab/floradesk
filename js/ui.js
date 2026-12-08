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

// Afficher les totaux de tout l’inventaire.
function showTotals() {
  let quantity = 0;
  let value = 0;

  for (const plant of plants) {
    quantity += plant.quantity;
    value += plant.quantity * plant.price;
  }

  referenceCount.textContent = numberFormat.format(plants.length);
  unitCount.textContent = numberFormat.format(quantity);
  stockValue.textContent = numberFormat.format(value);
}

// Remplir le filtre avec les catégories présentes dans l’inventaire.
export function fillCategories() {
  const selected = categoryFilter.value;
  const categories = [];

  for (const plant of plants) {
    if (!categories.includes(plant.category)) {
      categories.push(plant.category);
    }
  }

  categories.sort();
  categoryFilter.replaceChildren();

  const allCategories = document.createElement('option');
  allCategories.value = '';
  allCategories.textContent = 'Toutes les catégories';
  categoryFilter.appendChild(allCategories);

  for (const category of categories) {
    const option = document.createElement('option');
    option.value = category;
    option.textContent = category;
    categoryFilter.appendChild(option);
  }

  if (categories.includes(selected)) {
    categoryFilter.value = selected;
  }
}

// Créer et afficher la carte d’une plante.
function afficherPlante(plant) {
  const card = document.createElement('article');

  if (plant.image) {
    const image = document.createElement('img');
    image.alt = '';
    image.addEventListener('error', () => image.remove());
    image.src = plant.image;
    card.appendChild(image);
  }

  const titre = document.createElement('h3');
  titre.textContent = plant.name;

  const category = document.createElement('p');
  category.textContent = plant.category;
  category.className = 'category-tag';

  const details = document.createElement('p');
  const quantity = numberFormat.format(plant.quantity);
  const price = numberFormat.format(plant.price);
  details.textContent = `${quantity} en stock · ${price} DH`;

  card.append(titre, category, details);

  if (plant.quantity <= 5) {
    const badge = document.createElement('p');
    badge.textContent = 'Stock critique';
    badge.className = 'badge';
    card.appendChild(badge);
  }

  const editButton = document.createElement('button');
  editButton.type = 'button';
  editButton.textContent = 'Modifier';
  editButton.dataset.action = 'modifier';
  editButton.dataset.id = plant.id;
  editButton.setAttribute('aria-label', `Modifier ${plant.name}`);

  const deleteButton = document.createElement('button');
  deleteButton.type = 'button';
  deleteButton.textContent = 'Supprimer';
  deleteButton.dataset.action = 'supprimer';
  deleteButton.dataset.id = plant.id;
  deleteButton.setAttribute('aria-label', `Supprimer ${plant.name}`);

  card.append(editButton, deleteButton);
  plantList.appendChild(card);
}

// Afficher les résultats de la recherche, dans la limite demandée.
export function afficherPlantes(results, limit) {
  const visible = results.slice(0, limit);
  plantList.replaceChildren();

  for (const plant of visible) {
    afficherPlante(plant);
  }

  moreButton.hidden = visible.length === results.length;

  if (plants.length === 0) {
    inventoryStatus.textContent = 'L’inventaire est vide.';
  } else if (results.length === 0) {
    inventoryStatus.textContent = 'Aucune plante ne correspond à votre recherche.';
  } else {
    inventoryStatus.textContent = `${visible.length} sur ${results.length} résultats · ${plants.length} plantes au total`;
  }

  showTotals();
}

// Demander confirmation dans la carte avant de supprimer.
export function confirmDelete(plant, deleteButton) {
  const card = deleteButton.closest('article');
  const question = `Supprimer ${plant.name} de l’inventaire ?`;
  const confirmation = document.createElement('div');
  confirmation.setAttribute('role', 'group');
  confirmation.setAttribute('aria-label', question);

  const message = document.createElement('p');
  message.textContent = question;

  const confirmButton = document.createElement('button');
  confirmButton.type = 'button';
  confirmButton.textContent = 'Confirmer';
  confirmButton.dataset.action = 'confirmer';
  confirmButton.dataset.id = plant.id;

  const keepButton = document.createElement('button');
  keepButton.type = 'button';
  keepButton.textContent = 'Annuler';
  keepButton.addEventListener('click', () => {
    confirmation.remove();
    deleteButton.hidden = false;
    deleteButton.focus();
  });

  confirmation.append(message, confirmButton, keepButton);
  card.appendChild(confirmation);
  deleteButton.hidden = true;
  keepButton.focus();
}
