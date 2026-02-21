const beaches = [
  { name: "Santa Monica Beach, CA", lat: 34.0094, lon: -118.4973 },
  { name: "Huntington Beach, CA", lat: 33.6595, lon: -117.9988 },
  { name: "Waikiki Beach, HI", lat: 21.2766, lon: -157.8289 },
  { name: "South Beach, FL", lat: 25.7826, lon: -80.1341 },
  { name: "Myrtle Beach, SC", lat: 33.6891, lon: -78.8867 },
  { name: "Virginia Beach, VA", lat: 36.8529, lon: -75.978 },
  { name: "Cape May Beach, NJ", lat: 38.9351, lon: -74.906 },
  { name: "Cannon Beach, OR", lat: 45.8918, lon: -123.9615 },
  { name: "Outer Banks (Nags Head), NC", lat: 35.9574, lon: -75.6241 },
  { name: "Galveston Beach, TX", lat: 29.3013, lon: -94.7977 },
  { name: "Clearwater Beach, FL", lat: 27.9772, lon: -82.827 },
  { name: "Ocean City Beach, MD", lat: 38.3365, lon: -75.0849 }
];

const locateBtn = document.getElementById("locateBtn");
const statusEl = document.getElementById("status");
const resultsEl = document.getElementById("results");
const template = document.getElementById("beach-card-template");

locateBtn.addEventListener("click", () => {
  if (!navigator.geolocation) {
    statusEl.textContent = "Geolocation is not supported in this browser.";
    return;
  }

  statusEl.textContent = "Locating you and fetching water temperatures...";
  resultsEl.innerHTML = "";

  navigator.geolocation.getCurrentPosition(loadNearbyBeaches, handleGeoError, {
    enableHighAccuracy: true,
    timeout: 10000,
    maximumAge: 0
  });
});

async function loadNearbyBeaches({ coords }) {
  const nearbyBeaches = beaches
    .map((beach) => ({
      ...beach,
      distanceKm: haversineDistance(coords.latitude, coords.longitude, beach.lat, beach.lon)
    }))
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, 8);

  try {
    const cards = await Promise.all(
      nearbyBeaches.map(async (beach) => {
        const seaTempC = await fetchSeaTemperature(beach.lat, beach.lon);
        return { ...beach, seaTempC };
      })
    );

    renderCards(cards);
    statusEl.textContent = "Showing the 8 closest beaches to your location.";
  } catch (error) {
    statusEl.textContent = "Could not fetch live temperatures right now. Please try again.";
    console.error(error);
  }
}

async function fetchSeaTemperature(lat, lon) {
  const apiUrl = new URL("https://marine-api.open-meteo.com/v1/marine");
  apiUrl.searchParams.set("latitude", lat.toString());
  apiUrl.searchParams.set("longitude", lon.toString());
  apiUrl.searchParams.set("current", "sea_surface_temperature");
  apiUrl.searchParams.set("timezone", "auto");

  const response = await fetch(apiUrl);
  if (!response.ok) {
    throw new Error(`Open-Meteo request failed (${response.status})`);
  }

  const data = await response.json();
  return data?.current?.sea_surface_temperature ?? null;
}

function renderCards(beachData) {
  resultsEl.innerHTML = "";

  beachData.forEach((beach) => {
    const fragment = template.content.cloneNode(true);
    const card = fragment.querySelector(".beach-card");

    fragment.querySelector(".beach-name").textContent = beach.name;
    fragment.querySelector(".beach-distance").textContent = `${beach.distanceKm.toFixed(1)} km away`;

    const tempEl = fragment.querySelector(".beach-temp");
    const recommendationEl = fragment.querySelector(".beach-recommendation");

    if (typeof beach.seaTempC === "number") {
      tempEl.textContent = `Water temperature: ${beach.seaTempC.toFixed(1)}°C`;
      const recommendation = getRecommendation(beach.seaTempC);
      recommendationEl.textContent = recommendation.text;
      recommendationEl.classList.add(recommendation.className);
    } else {
      tempEl.textContent = "Water temperature unavailable";
      recommendationEl.textContent = "No recommendation available right now.";
    }

    resultsEl.appendChild(card);
  });
}

function getRecommendation(tempC) {
  if (tempC < 18) {
    return {
      text: "❄️ Cold water: better for quick dips, wetsuit recommended.",
      className: "recommend-cold"
    };
  }

  if (tempC < 23) {
    return {
      text: "🌤️ Cool water: swimmable for many, but can feel brisk.",
      className: "recommend-cool"
    };
  }

  if (tempC < 27) {
    return {
      text: "✅ Warm water: great conditions for swimming.",
      className: "recommend-warm"
    };
  }

  return {
    text: "☀️ Very warm water: ideal if you like tropical conditions.",
    className: "recommend-hot"
  };
}

function haversineDistance(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const earthRadiusKm = 6371;

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return earthRadiusKm * c;
}

function handleGeoError(error) {
  statusEl.textContent = `Location unavailable (${error.message}). Allow location access and retry.`;
}
