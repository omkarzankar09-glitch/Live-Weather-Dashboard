# SkyCast — Live Weather Dashboard

A responsive weather dashboard built with HTML5, CSS3 and vanilla JavaScript. It uses the free **Open-Meteo Geocoding API** and **Forecast API**, so no API key or paid service is required.

## Features

- Search for a city by name.
- Current temperature, apparent temperature and weather condition.
- Weather icons, humidity, wind speed and surface pressure.
- Five-day forecast with daily conditions and high/low temperatures.
- Input validation, loading feedback and helpful error messages.
- Network/API error handling.
- Remembers the last searched city with `localStorage`.
- Responsive layout for mobile, tablet and desktop.
- Safe dynamic text rendering with `textContent`.

## Project structure

```text
Live-Weather-Dashboard/
├── index.html
├── style.css
├── script.js
└── README.md
```

## Run locally

The project uses browser `fetch()` and remote HTTPS APIs. Run it from a local web server rather than opening the HTML file directly.

### Option 1: VS Code Live Server
1. Open the `Live-Weather-Dashboard` folder in Visual Studio Code.
2. Install the **Live Server** extension if it is not already installed.
3. Right-click `index.html` and choose **Open with Live Server**.

### Option 2: Python
Open a terminal in the project folder and run:

```bash
python -m http.server 8000
```

Then visit [http://localhost:8000](http://localhost:8000).

## Deploy on GitHub Pages

1. Create a new repository on GitHub (for example, `live-weather-dashboard`).
2. Upload the four project files, keeping `index.html` at the repository root.
3. Open the repository's **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select the `main` branch and `/ (root)` folder, then save.
6. Wait for GitHub Pages to publish the site. Open the Pages URL shown in Settings.

No build step, secrets, API key or server-side code is needed.

## APIs used

- Geocoding: `https://geocoding-api.open-meteo.com/v1/search`
- Forecast: `https://api.open-meteo.com/v1/forecast`
- Provider and documentation: [Open-Meteo](https://open-meteo.com/)

## Notes

- Temperatures are shown in Celsius and wind speed in km/h (Open-Meteo defaults).
- The forecast is based on the selected city's local timezone.
- Weather availability depends on the Open-Meteo service and your internet connection.
