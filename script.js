const plantList = document.querySelector('#plant-list');
const inventoryStatus = document.querySelector('#inventory-status');
const referenceCount = document.querySelector('#reference-count');
const unitCount = document.querySelector('#unit-count');
const stockValue = document.querySelector('#stock-value');
const searchInput = document.querySelector('#search');
const categoryFilter = document.querySelector('#category-filter');
const sortSelect = document.querySelector('#sort');
const moreButton = document.querySelector('#show-more');
const form = document.querySelector('#plant-form');
const formStatus = document.querySelector('#plant-form-status');
const saveButton = form.querySelector('button[type="submit"]');
const formTitle = document.querySelector('#form-title');
const plantDialog = document.querySelector('#plant-dialog');
const cancelButton = document.querySelector('#cancel-form');
const addButton = document.querySelector('#add-plant');

const numberFormat = new Intl.NumberFormat('fr-MA', {
  maximumFractionDigits: 2
});

const pageSize = 12;
let shownCount = pageSize;
let plants = [];
let editId = null;

function makeText(tag, value) {
  const element = document.createElement(tag);
  element.textContent = value;
  return element;
}

function makeCard(plant) {
  const card = document.createElement('article');
  if (plant.image) {
    const image = document.createElement('img');
    image.alt = '';
    image.addEventListener('error', () => image.remove());
    image.src = plant.image;
    card.append(image);
  }

  card.append(makeText('h3', plant.name));

  if (plant.scientificName) {
    card.append(makeText('p', plant.scientificName));
  }

  card.append(
    makeText('p', plant.category),
    makeText('p', `Exposition : ${plant.exposition}`),
    makeText('p', `Arrosage : ${plant.watering}`),
    makeText('p', `${numberFormat.format(plant.quantity)} en stock · ${numberFormat.format(plant.price)} DH`)
  );

  if (plant.quantity <= 5) {
    const badge = makeText('p', 'Stock critique');
    badge.className = 'badge';
    card.append(badge);
  }

  const editButton = makeText('button', 'Modifier');
  editButton.type = 'button';
  editButton.setAttribute('aria-label', `Modifier ${plant.name}`);
  editButton.addEventListener('click', () => openPlantForm(plant));
  const deleteButton = makeText('button', 'Supprimer');
  deleteButton.type = 'button';
  deleteButton.setAttribute('aria-label', `Supprimer ${plant.name}`);
  deleteButton.addEventListener('click', () => askToRemove(plant, card, deleteButton));
  card.append(editButton, deleteButton);

  return card;
}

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

function cleanText(value) {
  return value.toLocaleLowerCase('fr').normalize('NFD').replace(/\p{M}/gu, '');
}

function findPlants() {
  const query = cleanText(searchInput.value.trim());
  const category = categoryFilter.value;
  const [field, order] = sortSelect.value.split('-');
  const direction = order === 'desc' ? -1 : 1;

  const matches = plants.filter(plant => {
    const names = cleanText(`${plant.name} ${plant.scientificName || ''}`);
    return names.includes(query) && (!category || plant.category === category);
  });

  matches.sort((first, second) => {
    if (field === 'name') {
      return direction * first.name.localeCompare(second.name, 'fr');
    }

    return direction * (first[field] - second[field]);
  });

  return matches;
}

function fillCategories() {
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

function showPlants() {
  const matches = findPlants();
  const shown = matches.slice(0, shownCount);
  plantList.replaceChildren();

  shown.forEach(plant => {
    plantList.appendChild(makeCard(plant));
  });
  moreButton.hidden = shown.length >= matches.length;

  if (!plants.length) {
    inventoryStatus.textContent = 'L’inventaire est vide.';
  } else if (!matches.length) {
    inventoryStatus.textContent = 'Aucune plante ne correspond à votre recherche.';
  } else {
    inventoryStatus.textContent = `${shown.length} sur ${matches.length} résultats · ${plants.length} plantes au total`;
  }

  showTotals();
}

function validatePlant(fields) {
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

async function loadPlants() {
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
    fillCategories();
    showPlants();
    saveButton.disabled = false;
  } catch (error) {
    inventoryStatus.textContent = 'Impossible de charger l’inventaire. Rechargez la page pour réessayer.';
    console.error(error);
  }
}

// Activer les filtres une fois les données disponibles.
searchInput.addEventListener('input', refreshPlants);
categoryFilter.addEventListener('change', refreshPlants);
sortSelect.addEventListener('change', refreshPlants);

moreButton.addEventListener('click', () => {
  const firstNewIndex = shownCount;
  shownCount += pageSize;
  showPlants();
  const heading = plantList.children[firstNewIndex]?.querySelector('h3');

  if (heading) {
    heading.tabIndex = -1;
    heading.focus();
  }
});

let inventoryLoaded = false;

function refreshPlants() {
  if (inventoryLoaded) {
    shownCount = pageSize;
    showPlants();
  }
}

function clearForm() {
  editId = null;
  form.reset();
  formTitle.textContent = 'Ajouter une plante';
  formStatus.textContent = '';
}

function askToRemove(plant, card, deleteButton) {
  const question = `Supprimer ${plant.name} de l’inventaire ?`;
  const confirmation = document.createElement('div');
  confirmation.setAttribute('role', 'group');
  confirmation.setAttribute('aria-label', question);

  const confirmButton = makeText('button', 'Confirmer');
  confirmButton.type = 'button';
  confirmButton.addEventListener('click', () => removePlant(plant));

  const cancelButton = makeText('button', 'Annuler');
  cancelButton.type = 'button';
  cancelButton.addEventListener('click', () => {
    confirmation.remove();
    deleteButton.hidden = false;
    deleteButton.focus();
  });

  confirmation.append(makeText('p', question), confirmButton, cancelButton);
  card.append(confirmation);
  deleteButton.hidden = true;
  cancelButton.focus();
}

function removePlant(plant) {
  plants = plants.filter(item => item.id !== plant.id);

  if (editId === plant.id) {
    clearForm();
  }

  fillCategories();
  showPlants();
  inventoryStatus.textContent = `${plant.name} a été supprimée. ${inventoryStatus.textContent}`;
  searchInput.focus();
}

function openPlantForm(plant) {
  clearForm();

  if (plant) {
    editId = plant.id;
    formTitle.textContent = `Modifier ${plant.name}`;

    for (const input of form.elements) {
      if (input.name) {
        input.value = plant[input.name] ?? '';
      }
    }
  }

  plantDialog.showModal();
  form.elements.name.focus();
}

addButton.addEventListener('click', () => openPlantForm());
cancelButton.addEventListener('click', () => plantDialog.close());
plantDialog.addEventListener('close', clearForm);

form.addEventListener('submit', (event) => {
  event.preventDefault();

  const fields = Object.fromEntries(new FormData(form));
  const error = validatePlant(fields);

  if (error) {
    formStatus.textContent = error;
    return;
  }

  const plant = {
    id: editId ?? crypto.randomUUID(),
    ...fields,
    name: fields.name.trim(),
    scientificName: fields.scientificName.trim(),
    quantity: Number(fields.quantity),
    price: Number(fields.price.replace(',', '.')),
    image: fields.image.trim()
  };

  const isEditing = editId !== null;
  let message;

  if (!isEditing) {
    plants.push(plant);
    message = `${plant.name} a été ajoutée.`;
  } else {
    const index = plants.findIndex(item => item.id === editId);
    plants[index] = plant;
    message = `${plant.name} a été modifiée.`;
  }

  plantDialog.close();
  fillCategories();
  showPlants();
  inventoryStatus.textContent = message;

  if (isEditing) {
    searchInput.focus();
  }
});

loadPlants();
