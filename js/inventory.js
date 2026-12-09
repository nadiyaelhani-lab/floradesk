import { fetchPlants } from './api.js';
import { plants, setPlants, findPlants, addPlant, updatePlant, removePlant } from './state.js';
import { readInventory, saveInventory } from './storage.js';
import { afficherPlantes } from './ui.js';
import { checkField, checkForm, clearErrors } from './validate.js';

const plantList = document.querySelector('#plant-list');
const inventoryStatus = document.querySelector('#inventory-status');
const searchInput = document.querySelector('#search');
const categoryFilter = document.querySelector('#category-filter');
const sortSelect = document.querySelector('#sort');
const form = document.querySelector('#plant-form');
const fields = form.elements;
const formTitle = document.querySelector('#form-title');
const plantDialog = document.querySelector('#plant-dialog');
const saveButton = document.querySelector('#save-plant');
const addButton = document.querySelector('#add-plant');
const cancelButton = document.querySelector('#cancel-form');

let editId = null;

// Charger les plantes, puis afficher la liste.
export async function loadPlants() {
  try {
    let list = readInventory();
    if (list === null) {
      list = await fetchPlants();
    }
    setPlants(list);
    saveButton.disabled = false;
    showPlants();
  } catch {
    saveButton.disabled = true;
    inventoryStatus.textContent = 'Impossible de charger l’inventaire. Rechargez la page pour réessayer.';
  }
}

function getResults() {
  return findPlants(searchInput.value, categoryFilter.value, sortSelect.value);
}

function showPlants() {
  if (saveButton.disabled) return;
  const results = getResults();
  afficherPlantes(results);
}

// Bouton Ajouter
function openAddForm() {
  form.reset();
  clearErrors(form);
  editId = null;
  formTitle.textContent = 'Ajouter une plante';
  plantDialog.showModal();
}

// Bouton Modifier
function openEditForm(plant) {
  clearErrors(form);
  editId = plant.id;
  formTitle.textContent = 'Modifier ' + plant.name;

  fields.name.value = plant.name;
  fields.scientificName.value = plant.scientificName || '';
  fields.category.value = plant.category;
  fields.exposition.value = plant.exposition || '';
  fields.watering.value = plant.watering || '';
  fields.quantity.value = plant.quantity;
  fields.price.value = plant.price;
  fields.image.value = plant.image || '';
  plantDialog.showModal();
}

// Chercher un numéro libre parmi les identifiants déjà utilisés.
function newPlantId() {
  const ids = [];
  for (const plant of plants) {
    ids.push(plant.id);
  }

  let number = 1;
  while (ids.includes('plante-' + number)) {
    number++;
  }
  return 'plante-' + number;
}

function readPlant() {
  return {
    id: editId,
    name: fields.name.value.trim(),
    scientificName: fields.scientificName.value.trim(),
    category: fields.category.value,
    exposition: fields.exposition.value,
    watering: fields.watering.value,
    quantity: Number(fields.quantity.value),
    price: Number(fields.price.value),
    image: fields.image.value.trim()
  };
}

// Bouton Enregistrer
function savePlant(event) {
  event.preventDefault();
  if (!checkForm(form)) return;

  const plant = readPlant();
  if (editId === null) {
    plant.id = newPlantId();
    addPlant(plant);
  } else {
    updatePlant(plant);
  }

  saveInventory(plants);
  plantDialog.close();
  showPlants();
  inventoryStatus.textContent = plant.name + ' a été enregistrée.';
}

// Bouton Supprimer
function deletePlant(plant) {
  const confirmed = window.confirm('Supprimer ' + plant.name + ' de l’inventaire ?');
  if (!confirmed) return;

  removePlant(plant.id);
  saveInventory(plants);
  showPlants();
  inventoryStatus.textContent = plant.name + ' a été supprimée. ' + inventoryStatus.textContent;
}

function handlePlantClick(event) {
  const button = event.target.closest('button[data-action]');
  if (!button) return;

  const id = button.dataset.id;
  const action = button.dataset.action;
  for (const plant of plants) {
    if (String(plant.id) === id) {
      if (action === 'modifier') openEditForm(plant);
      if (action === 'supprimer') deletePlant(plant);
      return;
    }
  }
}

export function setupInventory() {
  searchInput.addEventListener('input', showPlants);
  categoryFilter.addEventListener('change', showPlants);
  sortSelect.addEventListener('change', showPlants);
  plantList.addEventListener('click', handlePlantClick);

  addButton.addEventListener('click', openAddForm);
  cancelButton.addEventListener('click', () => plantDialog.close());
  form.addEventListener('input', event => checkField(event.target));
  form.addEventListener('submit', savePlant);
}
