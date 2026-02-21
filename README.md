# BeachDay

BeachDay is a lightweight web app that finds beaches near a user's location, fetches live sea surface temperatures, and gives a swim recommendation (cold/cool/warm/very warm).

## 1) Implement the app

This project is intentionally simple: no build tooling and no framework.

### Project structure

- `index.html` → page structure, button, status text, and template for each beach card.
- `styles.css` → responsive layout and recommendation colors.
- `app.js` → geolocation flow, nearest-beach ranking, Open-Meteo API calls, and recommendation logic.
- `scripts/smoke_test.py` → lightweight automated smoke test.

### How the implementation works

1. The user clicks **Find beaches near me**.
2. The app requests browser geolocation (`navigator.geolocation`).
3. The app calculates distance from the user to known beach coordinates with the Haversine formula.
4. The closest 8 beaches are selected.
5. For each selected beach, the app fetches `current=sea_surface_temperature` from Open-Meteo Marine API.
6. Temperatures are mapped to recommendations:
   - `< 18°C`: cold
   - `18–22.9°C`: cool
   - `23–26.9°C`: warm
   - `>= 27°C`: very warm

If you want to extend the implementation, start by replacing the hard-coded beach list in `app.js` with a dynamic source (for example, your own beach database/API).

## 2) Run locally

```bash
python3 -m http.server 4173
```

Then open <http://localhost:4173>.

> Tip: geolocation usually requires `localhost` (or HTTPS in production).

## 3) Test the app

### Automated smoke test

This test checks the static app files are served and include expected content.

```bash
python3 scripts/smoke_test.py
```

### Manual functional test checklist

1. Open the app in a browser.
2. Click **Find beaches near me**.
3. Allow location access when prompted.
4. Confirm the status text updates and beach cards render.
5. Verify each card shows:
   - beach name,
   - distance,
   - water temperature (or fallback),
   - recommendation text.
6. Deny location permission and confirm you get a clear error message.

## Data source

- [Open-Meteo Marine API](https://open-meteo.com/en/docs/marine-weather-api)
