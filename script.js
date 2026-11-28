const weatherForm = document.getElementById("weatherForm");
const cityInput = document.getElementById("cityInput");
const weatherResult = document.getElementById("weatherResult");

console.log(weatherForm);
console.log(cityInput);
console.log(weatherResult);

weatherForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  const city = cityInput.value.trim();

  if (city === "") {
    weatherResult.textContent = "Please enter a city name.";
    return;
  }

  try {
    weatherResult.textContent = "Searching city...";

    const location = await getCityCoordinates(city);

    weatherResult.textContent = `Found: ${location.name} (${location.latitude}, ${location.longitude})`;
  } catch (error) {
    weatherResult.textContent = error.message;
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
