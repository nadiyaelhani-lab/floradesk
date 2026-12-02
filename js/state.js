let plants = [];

function addPlant(plant) {
  plants.push(plant);
}

function updatePlant(plant) {
  const index = plants.findIndex(item => item.id === plant.id);

  if (index !== -1) {
    plants[index] = plant;
  }
}

function removePlant(id) {
  plants = plants.filter(plant => plant.id !== id);
}
