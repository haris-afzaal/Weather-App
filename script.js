const weatherForm = document.getElementById("weatherForm");
const cityInput = document.getElementById("cityInput");
const weatherResult = document.getElementById("weatherResult");

const cityName = document.getElementById("cityName");
const temperature = document.getElementById("temperature");
const weatherCondition = document.getElementById("weatherCondition");
const weatherIcon = document.getElementById("weatherIcon");
const humidityValue = document.getElementById("humidityValue");
const windValue = document.getElementById("windValue");
const feelsLikeValue = document.getElementById("feelsLikeValue");

const weatherCard = document.querySelector(".weather-card");
const submitButton = weatherForm.querySelector("button");
const unitToggle = document.getElementById("unitToggle");

let currentTemperature = null;
let currentUnit = "C";

// Form Submit Event

weatherForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  const city = cityInput.value.trim();

  // Empty Input Validation
  if (city === "") {
    weatherCondition.textContent = "Please enter a city name.";
    cityInput.focus();
    return;
  }

  // City Name Validation
  if (!/^[a-zA-Z\s-]+$/.test(city)) {
    weatherCondition.textContent = "Please enter a valid city name.";
    cityInput.focus();
    return;
  }

  // Loading State
  submitButton.disabled = true;
  submitButton.textContent = "Loading...";
  weatherCondition.textContent = "Loading weather...";

  try {
    const location = await getCityCoordinates(city);

    const weather = await getWeather(location.latitude, location.longitude);

    currentTemperature = weather.temperature_2m;
    currentUnit = "C";

    temperature.textContent = `${currentTemperature}°C`;
    unitToggle.textContent = "Switch to °F";
    const condition = getWeatherCondition(weather.weather_code);
    const icon = getWeatherIcon(weather.weather_code);
    const theme = getWeatherTheme(weather.weather_code);

    // Display Weather Data
    cityName.textContent = location.name;
    currentTemperature = weather.temperature_2m;
    currentUnit = "C";

    temperature.textContent = `${currentTemperature}°C`;
    unitToggle.textContent = "Switch to °F";
    weatherCondition.textContent = condition;
    weatherIcon.textContent = icon;
    humidityValue.textContent = `${weather.relative_humidity_2m}%`;
    windValue.textContent = `${weather.wind_speed_10m} km/h`;
    feelsLikeValue.textContent = `${weather.apparent_temperature}°C`;

    // Update Weather Theme
    weatherCard.className = `weather-card ${theme}`;

    // Clear Input After Successful Search
    cityInput.value = "";
    cityInput.dispatchEvent(new Event("input", { bubbles: true }));
  } catch (error) {
    weatherCondition.textContent = error.message;
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Get Weather";
    cityInput.focus();
  }
});

// Get City Coordinates

async function getCityCoordinates(city) {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Unable to search for this city.");
  }

  const data = await response.json();

  if (!data.results || data.results.length === 0) {
    throw new Error("City not found. Please try another city.");
  }

  const location = data.results[0];

  return {
    name: location.name,
    latitude: location.latitude,
    longitude: location.longitude,
  };
}

// Get Weather Data

async function getWeather(latitude, longitude) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Unable to fetch weather data.");
  }

  const data = await response.json();

  return data.current;
}

// Get Weather Condition

function getWeatherCondition(code) {
  switch (code) {
    case 0:
      return "Clear Sky";
    case 1:
      return "Mainly Clear";
    case 2:
      return "Partly Cloudy";
    case 3:
      return "Overcast";
    case 45:
    case 48:
      return "Fog";
    case 51:
    case 53:
    case 55:
      return "Drizzle";
    case 61:
    case 63:
    case 65:
      return "Rain";
    case 71:
    case 73:
    case 75:
      return "Snow";
    case 80:
    case 81:
    case 82:
      return "Rain Showers";
    case 95:
    case 96:
    case 99:
      return "Thunderstorm";
    default:
      return "Unknown Weather";
  }
}

// Get Weather Icon

function getWeatherIcon(code) {
  switch (code) {
    case 0:
    case 1:
      return "☀️";
    case 2:
      return "🌤️";
    case 3:
      return "☁️";
    case 45:
    case 48:
      return "🌫️";
    case 51:
    case 53:
    case 55:
    case 61:
    case 63:
    case 65:
    case 80:
    case 81:
    case 82:
      return "🌧️";
    case 71:
    case 73:
    case 75:
      return "❄️";
    case 95:
    case 96:
    case 99:
      return "⛈️";
    default:
      return "🌡️";
  }
}

// Get Weather Theme

function getWeatherTheme(code) {
  if (code === 0 || code === 1) return "sunny";
  if (code === 2 || code === 3) return "cloudy";
  if (code === 45 || code === 48) return "foggy";
  if (code >= 71 && code <= 77) return "snowy";

  if ((code >= 51 && code <= 65) || (code >= 80 && code <= 82)) {
    return "rainy";
  }

  if (code >= 95) return "stormy";

  return "sunny";
}

unitToggle.addEventListener("click", function () {
  console.log("Toggle button clicked!");
  console.log("Current Temperature:", currentTemperature);
  console.log("Current Unit:", currentUnit);

  if (currentTemperature === null) return;

  if (currentUnit === "C") {
    const fahrenheit = (currentTemperature * 9) / 5 + 32;

    temperature.textContent = `${fahrenheit.toFixed(1)}°F`;

    currentUnit = "F";
    unitToggle.textContent = "Switch to °C";
  } else {
    temperature.textContent = `${currentTemperature}°C`;

    currentUnit = "C";
    unitToggle.textContent = "Switch to °F";
  }
});
