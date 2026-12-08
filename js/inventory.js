import { fetchPlants } from './api.js';
import { plants, setPlants, findPlants, addPlant, updatePlant, removePlant } from './state.js';
import { readInventory, saveInventory } from './storage.js';
import { afficherPlantes } from './ui.js';
import { checkField, checkForm, clearErrors } from './validate.js';

// Sélectionner les éléments HTML de l’inventaire
const plantList = document.querySelector('#plant-list');
const inventoryStatus = document.querySelector('#inventory-status');
const searchInput = document.querySelector('#search');
const categoryFilter = document.querySelector('#category-filter');
const sortSelect = document.querySelector('#sort');
const form = document.querySelector('#plant-form');
const fields = form.elements;
const saveButton = form.querySelector('button[type="submit"]');
const formTitle = document.querySelector('#form-title');
const plantDialog = document.querySelector('#plant-dialog');
const cancelButton = document.querySelector('#cancel-form');
const addButton = document.querySelector('#add-plant');

// Le formulaire utilise cet identifiant quand on modifie une plante.
let editId = null;

export async function loadPlants() {
  try {
    let list = readInventory();
    if (list === null) {
      list = await fetchPlants();
    }
    setPlants(list);
    saveButton.disabled = false;
    showPlants();
  } catch (error) {
    saveButton.disabled = true;
    inventoryStatus.textContent = 'Impossible de charger l’inventaire. Rechargez la page pour réessayer.';
    console.error(error);
  }
}

// Lire les filtres de la page et afficher les cartes.
function getResults() {
  return findPlants(searchInput.value, categoryFilter.value, sortSelect.value);
}

function showPlants() {
  if (!saveButton.disabled) {
    afficherPlantes(getResults());
  }
}

function showNewPlant(plant) {
  let results = getResults();
  if (!results.includes(plant)) {
    searchInput.value = plant.name;
    categoryFilter.value = '';
    results = getResults();
  }
  afficherPlantes(results);
  const index = results.indexOf(plant);
  const heading = plantList.children[index].querySelector('h3');
  heading.tabIndex = -1;
  heading.focus();
}

function clearForm() {
  editId = null;
  form.reset();
  clearErrors(form);
  formTitle.textContent = 'Ajouter une plante';
}

// Ajouter ou modifier une plante avec le même formulaire
function openForm(plant) {
  clearForm();

  if (plant) {
    editId = plant.id;
    formTitle.textContent = `Modifier ${plant.name}`;

    fields.name.value = plant.name;
    fields.scientificName.value = plant.scientificName || '';
    fields.category.value = plant.category;
    fields.exposition.value = plant.exposition || '';
    fields.watering.value = plant.watering || '';
    fields.quantity.value = plant.quantity;
    fields.price.value = plant.price;
    fields.image.value = plant.image || '';
  }

  plantDialog.showModal();
  fields.name.focus();
}

function savePlant(event) {
  event.preventDefault();

  if (!checkForm(form)) return;

  const plant = {
    id: editId,
    name: fields.name.value.trim(),
    scientificName: fields.scientificName.value.trim(),
    category: fields.category.value,
    exposition: fields.exposition.value,
    watering: fields.watering.value,
    quantity: Number(fields.quantity.value),
    price: Number(fields.price.value.replace(',', '.')),
    image: fields.image.value.trim()
  };

  plantDialog.close();
  if (plant.id === null) {
    plant.id = crypto.randomUUID();
    addPlant(plant);
    showNewPlant(plant);
    inventoryStatus.textContent = plant.name + ' a été ajoutée.';
  } else {
    updatePlant(plant);
    showPlants();
    inventoryStatus.textContent = plant.name + ' a été modifiée.';
    searchInput.focus();
  }
  saveInventory(plants);
}

function deletePlant(plant) {
  const confirmed = window.confirm('Supprimer ' + plant.name + ' de l’inventaire ?');
  if (!confirmed) return;

  removePlant(plant.id);
  if (editId === plant.id) clearForm();
  saveInventory(plants);
  showPlants();
  inventoryStatus.textContent = plant.name + ' a été supprimée. ' + inventoryStatus.textContent;
  searchInput.focus();
}

// Un clic sur une carte indique la plante et l’action choisies.
function handlePlantClick(event) {
  const button = event.target.closest('button[data-action]');
  if (!button) return;

  const plant = plants.find(item => String(item.id) === button.dataset.id);
  if (!plant) return;

  if (button.dataset.action === 'modifier') openForm(plant);
  if (button.dataset.action === 'supprimer') deletePlant(plant);
}

export function setupInventory() {
  plantList.addEventListener('click', handlePlantClick);
  searchInput.addEventListener('input', showPlants);
  categoryFilter.addEventListener('change', showPlants);
  sortSelect.addEventListener('change', showPlants);

  addButton.addEventListener('click', () => openForm());
  cancelButton.addEventListener('click', () => plantDialog.close());
  plantDialog.addEventListener('close', clearForm);

  form.addEventListener('input', event => checkField(event.target));
  form.addEventListener('submit', savePlant);
}
