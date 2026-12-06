

const cityNameElement = document.querySelector("#cityName");
const temperatureElement = document.querySelector("#temperature");
const humidityElement = document.querySelector("#humidity");
const windSpeedElement = document.querySelector("#windSpeed");
const weatherDescriptionElement = document.querySelector("#weatherDescription");
const weatherIconElement = document.querySelector("#weatherIcon");

const weatherForm = document.querySelector("#weatherForm");
const cityInput = document.querySelector("#cityInput");

weatherForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const city = cityInput.value.trim();

    if (city === "") {
        console.log("Please enter a city");
        return;
    }

    getCityCoordinates(city);
});

async function getCityCoordinates(city) {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`;

    try {
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(`HTTP Error: ${response.status}`);
        }

        const data = await response.json();

        if (!data.results || data.results.length === 0) {
            throw new Error("City not found");
        }

        const location = data.results[0];

        const latitude = location.latitude;
        const longitude = location.longitude;
        const cityName = location.name;

        await getWeather(latitude, longitude, cityName);

    } catch (error) {
        console.error("Request failed:", error.message);
    }
}

async function getWeather(latitude, longitude, cityName) {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code`;

    try {
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(`HTTP Error: ${response.status}`);
        }

        const data = await response.json();

        const temperature = data.current.temperature_2m;
        const humidity = data.current.relative_humidity_2m;
        const windSpeed = data.current.wind_speed_10m;
        const weatherCode = data.current.weather_code;

        const weatherInfo = getWeatherInfo(weatherCode);
        const temperatureInfo = getTemperatureInfo(temperature);

        displayWeather(cityName, temperature, humidity, windSpeed, weatherInfo, temperatureInfo);

    } catch (error) {
        console.error("Request failed:", error.message);
    }
}

function displayWeather(cityName, temperature, humidity, windSpeed, weatherInfo, temperatureInfo) {
    cityNameElement.innerText = cityName;
    temperatureElement.innerText = `${temperature}°C`;
    humidityElement.innerText = `${humidity}%`;
    windSpeedElement.innerText = `${windSpeed} km/h`;
    weatherDescriptionElement.innerText = `${weatherInfo.description} - ${temperatureInfo}`;
    weatherIconElement.innerText = weatherInfo.icon;
}

function getWeatherInfo(weatherCode) {
    if (weatherCode === 0) {
        return { description: "Clear Sky", icon: "☀️" };
    } else if (weatherCode === 1) {
        return { description: "Mainly Clear", icon: "🌤️" };
    } else if (weatherCode === 2) {
        return { description: "Partly Cloudy", icon: "⛅" };
    } else if (weatherCode === 3) {
        return { description: "Overcast", icon: "☁️" };
    } else if (weatherCode === 45 || weatherCode === 48) {
        return { description: "Fog", icon: "🌫️" };
    } else if ([51, 53, 55].includes(weatherCode)) {
        return { description: "Drizzle", icon: "🌦️" };
    } else if ([61, 63, 65].includes(weatherCode)) {
        return { description: "Rain", icon: "🌧️" };
    } else if ([71, 73, 75].includes(weatherCode)) {
        return { description: "Snowfall", icon: "❄️" };
    } else if ([80, 81, 82].includes(weatherCode)) {
        return { description: "Rain Showers", icon: "🌦️" };
    } else if ([95, 96, 99].includes(weatherCode)) {
        return { description: "Thunderstorm", icon: "⛈️" };
    } else {
        return { description: "Unknown Weather", icon: "🌡️" };
    }
}

function getTemperatureInfo(temperature) {
    if (temperature < 0) {
        return "Freezing";
    } else if (temperature <= 10) {
        return "Cold";
    } else if (temperature <= 17) {
        return "Chilly";
    } else if (temperature <= 25) {
        return "Pleasant";
    } else if (temperature <= 32) {
        return "Warm";
    } else {
        return "Hot";
    }
}
