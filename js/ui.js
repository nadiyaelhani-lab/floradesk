import { plants } from './state.js';

const plantList = document.querySelector('#plant-list');
const inventoryStatus = document.querySelector('#inventory-status');
const referenceCount = document.querySelector('#reference-count');
const unitCount = document.querySelector('#unit-count');
const stockValue = document.querySelector('#stock-value');

// Afficher les totaux de tout l’inventaire.
function showTotals() {
  let quantity = 0;
  let value = 0;

  for (const plant of plants) {
    quantity += plant.quantity;
    value += plant.quantity * plant.price;
  }

  referenceCount.textContent = plants.length;
  unitCount.textContent = quantity;
  stockValue.textContent = value.toFixed(2);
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
  const quantity = plant.quantity;
  const price = plant.price.toFixed(2);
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

  const deleteButton = document.createElement('button');
  deleteButton.type = 'button';
  deleteButton.textContent = 'Supprimer';
  deleteButton.dataset.action = 'supprimer';
  deleteButton.dataset.id = plant.id;

  card.append(editButton, deleteButton);
  plantList.appendChild(card);
}

// Afficher les résultats de la recherche.
export function afficherPlantes(results) {
  plantList.replaceChildren();

  for (const plant of results) {
    afficherPlante(plant);
  }

  if (plants.length === 0) {
    inventoryStatus.textContent = 'L’inventaire est vide.';
  } else if (results.length === 0) {
    inventoryStatus.textContent = 'Aucune plante ne correspond à votre recherche.';
  } else {
    inventoryStatus.textContent = `${results.length} résultats · ${plants.length} plantes au total`;
  }

  showTotals();
}
