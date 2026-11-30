const weatherForm = document.getElementById("weatherForm");
const cityInput = document.getElementById("cityInput");
const weatherResult = document.getElementById("weatherResult");

const cityName = document.getElementById("cityName");
const temperature = document.getElementById("temperature");
const weatherCondition = document.getElementById("weatherCondition");
const weatherIcon = document.getElementById("weatherIcon");
const humidityValue = document.getElementById("humidityValue");
const windValue = document.getElementById("windValue");



console.log(weatherForm);
console.log(cityInput);
console.log(weatherResult);


weatherForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const city = cityInput.value.trim();

    if (city === "") {
        weatherCondition.textContent = "Please enter a city name.";
        return;
    }

    try {
        weatherCondition.textContent = "Loading weather...";

        const location = await getCityCoordinates(city);

        const weather = await getWeather(
            location.latitude,
            location.longitude
        );

        const condition = getWeatherCondition(
            weather.weather_code
        );

        cityName.textContent = location.name;
        temperature.textContent = `${weather.temperature_2m}°C`;
        weatherCondition.textContent = condition;
        humidityValue.textContent = `${weather.relative_humidity_2m}%`;
        windValue.textContent = `${weather.wind_speed_10m} km/h`;

    } catch (error) {
        weatherCondition.textContent = error.message;
    }
});




async function getCityCoordinates(city) {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

  const response = await fetch(url);
  const data = await response.json();

  if (!data.results || data.results.length === 0) {
    throw new Error("City not found");
  }

  const location = data.results[0];

  return {
    name: location.name,
    latitude: location.latitude,
    longitude: location.longitude,
  };
}

async function getWeather(latitude, longitude) {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m`;

    const response = await fetch(url);
    const data = await response.json();

    return data.current;
}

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
            return "Thunderstorm";

        default:
            return "Unknown Weather";
    }
}
