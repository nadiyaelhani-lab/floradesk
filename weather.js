const weatherForm = document.querySelector('#weather-form');
const cityInput = document.querySelector('#city');
const weatherStatus = document.querySelector('#weather-status');
const weatherButton = weatherForm.querySelector('button');

async function findCity(name) {
  const url = new URL('https://geocoding-api.open-meteo.com/v1/search');
  url.searchParams.set('name', name);
  url.searchParams.set('language', 'fr');
  url.searchParams.set('count', '1');

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error('Recherche de ville indisponible.');
  }

  const data = await response.json();
  return data.results ? data.results[0] : null;
}

async function getWeather(city) {
  const url = new URL('https://api.open-meteo.com/v1/forecast');
  url.searchParams.set('latitude', city.latitude);
  url.searchParams.set('longitude', city.longitude);
  url.searchParams.set('current', 'temperature_2m,relative_humidity_2m,wind_speed_10m');

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error('Prévisions indisponibles.');
  }

  return response.json();
}

async function showWeather(event) {
  event.preventDefault();

  if (weatherButton.disabled) {
    return;
  }

  const name = cityInput.value.trim();

  if (!name) {
    weatherStatus.textContent = 'Saisissez le nom d’une ville.';
    return;
  }

  weatherButton.disabled = true;
  weatherStatus.textContent = 'Recherche de la météo…';

  try {
    const city = await findCity(name);

    if (!city) {
      weatherStatus.textContent = 'Ville introuvable. Vérifiez le nom saisi.';
      return;
    }

    const data = await getWeather(city);
    const weather = data.current;
    const place = city.country ? city.name + ', ' + city.country : city.name;
    weatherStatus.textContent = `${place} · ${weather.temperature_2m} °C · Humidité ${weather.relative_humidity_2m} % · Vent ${weather.wind_speed_10m} km/h`;
  } catch {
    weatherStatus.textContent = 'Impossible de charger la météo. Réessayez.';
  } finally {
    weatherButton.disabled = false;
  }
}

weatherForm.addEventListener('submit', showWeather);
