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
const saveButton = form.querySelector('button[type="submit"]');
const formTitle = document.querySelector('#form-title');
const plantDialog = document.querySelector('#plant-dialog');
const cancelButton = document.querySelector('#cancel-form');
const addButton = document.querySelector('#add-plant');

const numberFormat = new Intl.NumberFormat('fr-MA', {
  maximumFractionDigits: 2
});

const pageSize = 12;
let limit = pageSize;
let plants = [];
let editId = null;
let plantsLoaded = false;

function createText(tag, value) {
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
  editButton.addEventListener('click', () => openForm(plant));
  const deleteButton = createText('button', 'Supprimer');
  deleteButton.type = 'button';
  deleteButton.setAttribute('aria-label', `Supprimer ${plant.name}`);
  deleteButton.addEventListener('click', () => confirmDelete(plant, card, deleteButton));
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

function cleanText(value) {
  return value.toLocaleLowerCase('fr').normalize('NFD').replace(/\p{M}/gu, '');
}

function findPlants() {
  const query = cleanText(searchInput.value.trim());
  const category = categoryFilter.value;
  const [field, order] = sortSelect.value.split('-');
  const direction = order === 'desc' ? -1 : 1;

  const results = [];

  for (const plant of plants) {
    const names = cleanText(plant.name + ' ' + (plant.scientificName || ''));

    if (!names.includes(query)) {
      continue;
    }

    if (category && plant.category !== category) {
      continue;
    }

    results.push(plant);
  }

  results.sort((first, second) => {
    if (field === 'name') {
      return direction * first.name.localeCompare(second.name, 'fr');
    }

    return direction * (first[field] - second[field]);
  });

  return results;
}

function fillCategories() {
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

function showPlants() {
  const results = findPlants();
  const visible = results.slice(0, limit);
  plantList.replaceChildren();

  visible.forEach(plant => {
    plantList.appendChild(makeCard(plant));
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

function fieldError(name, text) {
  const value = text.trim();

  if (name === 'name' && !/\p{L}/u.test(value)) {
    return 'Le nom commun doit contenir au moins une lettre.';
  }

  if (name === 'category' && !value) {
    return 'Choisissez une catégorie.';
  }

  if (name === 'exposition' && !value) {
    return 'Choisissez une exposition.';
  }

  if (name === 'quantity' && (!/^\d+$/.test(value) || !Number.isSafeInteger(Number(value)))) {
    return 'Indiquez une quantité entière et positive ou nulle.';
  }

  if (name === 'price') {
    const cents = Math.round(Number(value.replace(',', '.')) * 100);

    if (!/^\d+([.,]\d{1,2})?$/.test(value) || !Number.isSafeInteger(cents)) {
      return 'Indiquez un prix positif ou nul, avec deux décimales au maximum.';
    }
  }

  if (name === 'image' && value) {
    if (!/^https?:\/\//i.test(value)) {
      return 'L’URL de l’image doit commencer par http:// ou https://.';
    }

    try {
      new URL(value);
    } catch {
      return 'Indiquez une URL d’image valide.';
    }
  }

  return '';
}

function checkField(input) {
  const hint = document.querySelector('#' + input.id + '-error');

  if (!hint) {
    return true;
  }

  const error = fieldError(input.name, input.value);
  hint.textContent = error;

  if (error) {
    input.setAttribute('aria-invalid', 'true');
    return false;
  }

  input.removeAttribute('aria-invalid');
  return true;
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
    plantsLoaded = true;
    fillCategories();
    showPlants();
    saveButton.disabled = false;
  } catch (error) {
    inventoryStatus.textContent = 'Impossible de charger l’inventaire. Rechargez la page pour réessayer.';
    console.error(error);
  }
}

function showMore() {
  const firstNewIndex = limit;
  limit += pageSize;
  showPlants();
  const newCard = plantList.children[firstNewIndex];

  if (!newCard) {
    return;
  }

  const heading = newCard.querySelector('h3');

  if (heading) {
    heading.tabIndex = -1;
    heading.focus();
  }
}

function resetList() {
  if (plantsLoaded) {
    limit = pageSize;
    showPlants();
  }
}

function clearForm() {
  editId = null;
  form.reset();
  formTitle.textContent = 'Ajouter une plante';
  for (const hint of form.querySelectorAll('.field-error')) {
    hint.textContent = '';
  }

  for (const input of form.querySelectorAll('[aria-invalid]')) {
    input.removeAttribute('aria-invalid');
  }
}

function confirmDelete(plant, card, deleteButton) {
  const question = `Supprimer ${plant.name} de l’inventaire ?`;
  const confirmation = document.createElement('div');
  confirmation.setAttribute('role', 'group');
  confirmation.setAttribute('aria-label', question);

  const confirmButton = createText('button', 'Confirmer');
  confirmButton.type = 'button';
  confirmButton.addEventListener('click', () => deletePlant(plant));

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

function deletePlant(plant) {
  plants = plants.filter(item => item.id !== plant.id);

  if (editId === plant.id) {
    clearForm();
  }

  fillCategories();
  showPlants();
  inventoryStatus.textContent = `${plant.name} a été supprimée. ${inventoryStatus.textContent}`;
  searchInput.focus();
}

function openForm(plant) {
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

function savePlant(event) {
  event.preventDefault();

  let firstError = null;

  for (const input of form.elements) {
    if (!checkField(input) && !firstError) {
      firstError = input;
    }
  }

  if (firstError) {
    firstError.focus();
    return;
  }

  const fields = Object.fromEntries(new FormData(form));

  const plant = {
    id: editId ?? crypto.randomUUID(),
    category: fields.category,
    exposition: fields.exposition,
    watering: fields.watering,
    name: fields.name.trim(),
    scientificName: fields.scientificName.trim(),
    quantity: Number(fields.quantity),
    price: Number(fields.price.replace(',', '.')),
    image: fields.image.trim()
  };

  const isEditing = editId !== null;
  let action = 'ajoutée';

  if (isEditing) {
    const index = plants.findIndex(item => item.id === editId);
    plants[index] = plant;
    action = 'modifiée';
  } else {
    plants.push(plant);
  }

  plantDialog.close();
  fillCategories();
  showPlants();
  inventoryStatus.textContent = `${plant.name} a été ${action}.`;

  if (isEditing) {
    searchInput.focus();
  }
}

// Activer les filtres une fois les données disponibles.
searchInput.addEventListener('input', resetList);
categoryFilter.addEventListener('change', resetList);
sortSelect.addEventListener('change', resetList);

moreButton.addEventListener('click', showMore);

addButton.addEventListener('click', () => openForm());
cancelButton.addEventListener('click', () => plantDialog.close());
plantDialog.addEventListener('close', clearForm);

form.addEventListener('input', event => {
  checkField(event.target);
});
form.addEventListener('submit', savePlant);

loadPlants();
