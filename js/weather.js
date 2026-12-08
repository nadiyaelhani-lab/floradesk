import { findCity, fetchWeather } from './api.js';
import { readSaved, saveValue } from './storage.js';

// Afficher la météo et le conseil d’arrosage
const weatherForm = document.querySelector('#weather-form');
const cityInput = document.querySelector('#city');
const weatherStatus = document.querySelector('#weather-status');
const weatherButton = weatherForm.querySelector('button');

function wateringTip(temperature, precipitation) {
  if (precipitation > 0) {
    return 'Précipitations récentes : vérifiez le sol avant d’arroser.';
  }

  if (temperature >= 30) {
    return 'Forte chaleur : surveillez l’humidité du sol.';
  }

  return 'Vérifiez l’humidité du sol avant d’arroser.';
}

async function showWeather(event) {
  event.preventDefault();

  if (weatherButton.disabled) {
    return;
  }

  const name = cityInput.value.trim();

  if (name === '') {
    weatherStatus.textContent = 'Saisissez le nom d’une ville.';
    return;
  }

  weatherButton.disabled = true;
  weatherStatus.textContent = 'Recherche de la ville…';

  try {
    const city = await findCity(name);

    if (!city) {
      weatherStatus.textContent = 'Ville introuvable au Maroc. Vérifiez le nom saisi.';
      return;
    }

    const citySaved = saveValue('floradesk.city', city.name);
    let place = city.name;
    if (city.country) {
      place += ', ' + city.country;
    }
    weatherStatus.textContent = 'Chargement de la météo…';
    const data = await fetchWeather(city);
    const current = data.current || {};
    const temperature = current.temperature_2m;
    const wind = current.wind_speed_10m;
    const precipitation = current.precipitation;

    if (!Number.isFinite(temperature) || !Number.isFinite(wind)) {
      weatherStatus.textContent = 'Température ou vent indisponible pour cette ville. Réessayez.';
      return;
    }

    let precipitationText = 'Précipitations indisponibles';

    if (Number.isFinite(precipitation)) {
      precipitationText = 'Précipitations récentes : ' + precipitation.toLocaleString('fr-MA') + ' mm';
    }

    const tip = wateringTip(temperature, precipitation);
    weatherStatus.textContent = `${place} · ${temperature} °C · Vent : ${wind} km/h · ${precipitationText}. ${tip}`;
    if (!citySaved) {
      weatherStatus.textContent += ' La ville ne sera pas mémorisée sur ce navigateur.';
    }
  } catch {
    weatherStatus.textContent = 'Impossible de charger la météo. Réessayez.';
  } finally {
    weatherButton.disabled = false;
  }
}

export function setupWeather() {
  cityInput.value = readSaved('floradesk.city') || '';
  weatherForm.addEventListener('submit', showWeather);
}
