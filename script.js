'use strict';

// Open-Meteo provides free geocoding and forecast endpoints; no API key is needed.
const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';
const STORAGE_KEY = 'skycast-last-city';

const form = document.getElementById('search-form');
const cityInput = document.getElementById('city-input');
const searchButton = document.getElementById('search-button');
const searchHint = document.getElementById('search-hint');
const statusMessage = document.getElementById('status-message');
const statusText = document.getElementById('status-text');
const weatherContent = document.getElementById('weather-content');
const forecastGrid = document.getElementById('forecast-grid');

const weatherCodes = {
  0: ['Clear sky', '☀️'], 1: ['Mainly clear', '🌤️'], 2: ['Partly cloudy', '⛅'],
  3: ['Overcast', '☁️'], 45: ['Fog', '🌫️'], 48: ['Rime fog', '🌫️'],
  51: ['Light drizzle', '🌦️'], 53: ['Drizzle', '🌦️'], 55: ['Dense drizzle', '🌧️'],
  56: ['Freezing drizzle', '🌧️'], 57: ['Heavy freezing drizzle', '🌧️'],
  61: ['Light rain', '🌦️'], 63: ['Rain', '🌧️'], 65: ['Heavy rain', '🌧️'],
  66: ['Freezing rain', '🌧️'], 67: ['Heavy freezing rain', '🌧️'],
  71: ['Light snow', '🌨️'], 73: ['Snow', '❄️'], 75: ['Heavy snow', '❄️'],
  77: ['Snow grains', '🌨️'], 80: ['Rain showers', '🌦️'], 81: ['Rain showers', '🌧️'],
  82: ['Heavy rain showers', '⛈️'], 85: ['Snow showers', '🌨️'], 86: ['Heavy snow showers', '❄️'],
  95: ['Thunderstorm', '⛈️'], 96: ['Thunderstorm with hail', '⛈️'], 99: ['Heavy thunderstorm', '⛈️']
};

function getWeatherInfo(code) {
  return weatherCodes[code] || ['Weather unavailable', '🌡️'];
}

function showStatus(message, isError = false) {
  statusMessage.hidden = false;
  statusMessage.classList.toggle('error', isError);
  statusText.textContent = message;
  statusMessage.querySelector('.loader').hidden = isError;
}

function hideStatus() {
  statusMessage.hidden = true;
  statusMessage.classList.remove('error');
}

function setLoading(isLoading) {
  searchButton.disabled = isLoading;
  searchButton.querySelector('span').textContent = isLoading ? 'Loading' : 'Search';
  cityInput.disabled = isLoading;
}

function formatDay(dateString, index) {
  if (index === 0) return 'Today';
  return new Intl.DateTimeFormat(undefined, { weekday: 'short' }).format(new Date(`${dateString}T12:00:00`));
}

function formatLocalTime(timeString) {
  if (!timeString) return 'Local time';
  const date = new Date(timeString);
  return `Updated ${new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(date)}`;
}

function renderCurrent(city, data) {
  const current = data.current;
  const info = getWeatherInfo(current.weather_code);
  document.getElementById('city-name').textContent = city.name;
  const region = [city.admin1, city.country].filter(Boolean).join(', ');
  document.getElementById('city-region').textContent = region;
  document.getElementById('current-icon').textContent = info[1];
  document.getElementById('current-temperature').textContent = `${Math.round(current.temperature_2m)}°`;
  document.getElementById('current-condition').textContent = info[0];
  document.getElementById('feels-like').textContent = `Feels like ${Math.round(current.apparent_temperature)}°`;
  document.getElementById('humidity').textContent = `${Math.round(current.relative_humidity_2m)}%`;
  document.getElementById('wind-speed').textContent = `${Math.round(current.wind_speed_10m)} km/h`;
  document.getElementById('pressure').textContent = `${Math.round(current.surface_pressure)} hPa`;
  document.getElementById('updated-label').textContent = formatLocalTime(current.time);
}

function renderForecast(daily) {
  forecastGrid.replaceChildren();
  daily.time.slice(0, 5).forEach((date, index) => {
    const info = getWeatherInfo(daily.weather_code[index]);
    const card = document.createElement('article');
    card.className = 'forecast-card';

    const day = document.createElement('p');
    day.className = 'forecast-day';
    day.textContent = formatDay(date, index);

    const icon = document.createElement('span');
    icon.className = 'forecast-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = info[1];

    const condition = document.createElement('p');
    condition.className = 'forecast-condition';
    condition.textContent = info[0];

    const temps = document.createElement('div');
    temps.className = 'forecast-temps';
    const high = document.createElement('span');
    high.className = 'forecast-high';
    high.textContent = `${Math.round(daily.temperature_2m_max[index])}°`;
    const low = document.createElement('span');
    low.className = 'forecast-low';
    low.textContent = `${Math.round(daily.temperature_2m_min[index])}°`;

    temps.append(high, low);
    card.append(day, icon, condition, temps);
    forecastGrid.append(card);
  });
}

async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Weather service returned ${response.status}. Please try again.`);
  }
  return response.json();
}

async function searchWeather(cityName) {
  const query = cityName.trim();
  if (!query) {
    showStatus('Please enter a city name to search.', true);
    cityInput.focus();
    return;
  }
  if (query.length < 2) {
    showStatus('Enter at least 2 characters for a city name.', true);
    cityInput.focus();
    return;
  }

  hideStatus();
  setLoading(true);
  showStatus(`Finding the forecast for ${query}...`);

  try {
    const geocodingUrl = new URL(GEOCODING_URL);
    geocodingUrl.search = new URLSearchParams({ name: query, count: '1', language: 'en', format: 'json' });
    const geocoding = await fetchJson(geocodingUrl);

    if (!geocoding.results || geocoding.results.length === 0) {
      throw new Error(`We couldn't find “${query}”. Check the spelling or try another city.`);
    }

    const city = geocoding.results[0];
    showStatus(`Loading weather for ${city.name}...`);
    const forecastUrl = new URL(FORECAST_URL);
    forecastUrl.search = new URLSearchParams({
      latitude: city.latitude,
      longitude: city.longitude,
      current: 'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m,surface_pressure',
      daily: 'weather_code,temperature_2m_max,temperature_2m_min',
      forecast_days: '5',
      timezone: 'auto'
    });
    const weather = await fetchJson(forecastUrl);

    if (!weather.current || !weather.daily || !weather.daily.time) {
      throw new Error('Weather data is temporarily unavailable. Please try again.');
    }

    renderCurrent(city, weather);
    renderForecast(weather.daily);
    weatherContent.hidden = false;
    hideStatus();
    searchHint.textContent = `Showing live conditions for ${city.name}.`;
    localStorage.setItem(STORAGE_KEY, query);
  } catch (error) {
    weatherContent.hidden = true;
    showStatus(error instanceof TypeError
      ? 'Unable to connect. Check your internet connection and try again.'
      : error.message || 'Something went wrong. Please try again.', true);
  } finally {
    setLoading(false);
  }
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  searchWeather(cityInput.value);
});

// Restore the last searched city, or show a useful default on first visit.
const savedCity = localStorage.getItem(STORAGE_KEY);
const initialCity = savedCity || 'London';
cityInput.value = initialCity;
searchWeather(initialCity);
