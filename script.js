// You need to get your own API key from https://openweathermap.org/api
const API_KEY = "2f948435bd06a910426ade04ff4f73d9"; // Replace with your actual API key
const CURRENT_URL = "https://api.openweathermap.org/data/2.5/weather";
const FORECAST_URL = "https://api.openweathermap.org/data/2.5/forecast";

const form = document.getElementById("search-form");
const cityInput = document.getElementById("city-input");
const geoBtn = document.getElementById("geo-btn");
const currentCard = document.getElementById("current");
const fcSection = document.getElementById("forecast");
const fcTitle = document.getElementById("forecast-title");
const themeToggle = document.getElementById("theme-toggle");

// Theme Setup
if (localStorage.getItem("theme") === "dark") {
  document.body.classList.add("dark");
}
setThemeIcon();

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  localStorage.setItem("theme", document.body.classList.contains("dark") ? "dark" : "light");
  setThemeIcon();
});

function setThemeIcon() {
  themeToggle.textContent = document.body.classList.contains("dark") ? "☀️" : "🌙";
}

// Event Listeners
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const city = cityInput.value.trim();
  if (city) fetchWeatherByCity(city);
});

geoBtn.addEventListener("click", () => {
  if (!navigator.geolocation) return alert("Geolocation not supported.");
  navigator.geolocation.getCurrentPosition(
    ({ coords }) => fetchWeatherByCoords(coords.latitude, coords.longitude),
    () => alert("Unable to retrieve location.")
  );
});

// API Callers with improved error handling
async function fetchWeatherByCity(city) {
  if (API_KEY === "YOUR_API_KEY_HERE") {
    alert("Please add your OpenWeatherMap API key to the script.js file");
    return;
  }

  try {
    const [current, forecast] = await Promise.all([
      fetchJSON(`${CURRENT_URL}?q=${encodeURIComponent(city)}&units=metric&appid=${API_KEY}`),
      fetchJSON(`${FORECAST_URL}?q=${encodeURIComponent(city)}&units=metric&appid=${API_KEY}`)
    ]);
    renderWeather(current, forecast);
  } catch (error) {
    console.error("Weather fetch error:", error);
    handleApiError(error);
  }
}

async function fetchWeatherByCoords(lat, lon) {
  if (API_KEY === "YOUR_API_KEY_HERE") {
    alert("Please add your OpenWeatherMap API key to the script.js file");
    return;
  }

  try {
    const [current, forecast] = await Promise.all([
      fetchJSON(`${CURRENT_URL}?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`),
      fetchJSON(`${FORECAST_URL}?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`)
    ]);
    renderWeather(current, forecast);
  } catch (error) {
    console.error("Weather fetch error:", error);
    handleApiError(error);
  }
}

async function fetchJSON(url) {
  const res = await fetch(url);
  
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    const error = new Error(`HTTP ${res.status}: ${res.statusText}`);
    error.status = res.status;
    error.data = errorData;
    throw error;
  }
  
  return await res.json();
}

function handleApiError(error) {
  let message = "Error fetching weather data. ";
  
  if (error.status === 401) {
    message = "Invalid API key. Please check your OpenWeatherMap API key.";
  } else if (error.status === 404) {
    message = "City not found. Please check the spelling and try again.";
  } else if (error.status === 429) {
    message = "API limit exceeded. Please try again later.";
  } else if (error.data && error.data.message) {
    message += error.data.message;
  } else {
    message += "Please try again later.";
  }
  
  alert(message);
}

// Render Function
function renderWeather(current, forecast) {
  if (current.cod !== 200) {
    alert(current.message || "City not found");
    return;
  }

  currentCard.innerHTML = `
    <h2>${current.name}, ${current.sys.country}</h2>
    <img src="https://openweathermap.org/img/wn/${current.weather[0].icon}@2x.png" alt="${current.weather[0].description}">
    <p class="temp">${Math.round(current.main.temp)}°C</p>
    <p>${current.weather[0].description}</p>
    <p>Humidity: ${current.main.humidity}% | Wind: ${current.wind.speed} m/s</p>
  `;
  currentCard.classList.remove("hidden");

  const noonForecasts = forecast.list.filter(item => item.dt_txt.includes("12:00:00"));
  fcSection.innerHTML = noonForecasts.map(day => {
    const date = new Date(day.dt * 1000);
    const label = date.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });
    return `
      <div class="card">
        <p>${label}</p>
        <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}.png" alt="${day.weather[0].description}">
        <p><strong>${Math.round(day.main.temp)}°C</strong></p>
      </div>
    `;
  }).join("");

  fcTitle.classList.remove("hidden");
  fcSection.classList.remove("hidden");
}