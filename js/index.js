console.log("JS loaded");

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const forecastBtn = document.getElementById("forecastBtn");
const weatherData = document.getElementById("weatherData");
const unitSelect = document.getElementById("unitSelect");
const stateInput = document.getElementById("stateInput");
const timeDisplay = document.getElementById("timeDisplay");

forecastBtn.addEventListener("click", getForecast);
searchBtn.addEventListener("click", getCityWeather);
cityInput.addEventListener("keydown", (e) => {
    if(e.key === "Enter") getCityWeather();
});

function getCoordinates(city, state) {
    return fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}`)
        .then(res => res.json())
        .then(data => {

            if (!data.results || data.results.length === 0) {
                throw new Error("City not found");
            }

            let results = data.results;

            if (state) {
                const s = state.toLowerCase();

                results = results.filter(place =>
                    place.admin1?.toLowerCase().includes(s)
                );
            }

            if (results.length === 0) {
                throw new Error("City not found in that state");
            }

            return {
                lat: results[0].latitude,
                lon: results[0].longitude
            };
        });
}

function convertTemp(tempC) {
    if (!unitSelect) return tempC;

    if (unitSelect.value === "f") {
        return (tempC * 9/5) + 32;
    }
    return tempC;
}

function getUnitSymbol() {
    if (!unitSelect) return "C";
    return unitSelect.value === "f" ? "F" : "C";
}

function formatTemp(temp) {
    return Math.round(temp);
}

function getForecast() {

    weatherData.innerHTML = "";

    const city = cityInput.value.trim();
    const state = stateInput.value.trim();

    if (!city) {
        weatherData.innerHTML = "Please enter a city name.";
        return;
    }

    getCoordinates(city, state)
        .then(({ lat, lon }) => {
            return fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=temperature_2m_max,temperature_2m_min&timezone=auto`);
        })
        .then(res => res.json())
        .then(data => {

            if (!data.daily) {
                weatherData.innerHTML = "No forecast data available";
                return;
            }

            let html = "<h3>7-Day Forecast</h3>";

            for (let i = 0; i < Math.min(7, data.daily.time.length); i++) {
                html += `
                    <p>
                        ${data.daily.time[i]} —
                        High: ${formatTemp(convertTemp(data.daily.temperature_2m_max[i]))}°${getUnitSymbol()},
                        Low: ${formatTemp(convertTemp(data.daily.temperature_2m_min[i]))}°${getUnitSymbol()}
                    </p>
                `;
            }

            weatherData.innerHTML = html;
        })
        .catch(err => {
            weatherData.innerHTML = "Failed to load forecast.";
            console.error(err);
        });
}


function getCityWeather() {

    console.log("button clicked");

     weatherData.innerHTML = "";


    const city = cityInput.value.trim();

    if (!city) {
        weatherData.innerHTML = "Please enter a city name.";
        return;
    }

    fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}`)

    
        .then(res => res.json())
        .then(data => {

            if (!data.results || data.results.length === 0) {
               throw new Error("City not found");
            }

            const state = stateInput.value.trim().toLowerCase();

            let results = data.results;

            if (state) {
                results = results.filter(place =>  {
                    const apiState = place.admin1?.toLowerCase();
                    const apiCode = place.admin1_code?.toLowerCase();

                    return (
                        apiState?.includes(state) ||
                        apiCode === state
                    );
                });
            }

            if (results.length === 0) {
                throw new Error("City not found in that state");
            }

            const lat = results[0].latitude;
            const lon = results[0].longitude;

            return fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`);
        })
        .then(res => res.json())
        .then(weather => {

            weatherData.innerHTML = `
                <h3>City Weather</h3>
                <p>Temperature: ${formatTemp(convertTemp(weather.current_weather.temperature))}°${getUnitSymbol()}</p>
                <p>Wind Speed: ${weather.current_weather.windspeed} km/h</p>
        `;
    })
    .catch(err => {
        weatherData.innerHTML = "Error loading city weather.";
        console.error(err);
    });

}

function updateClock() {
        const now = new Date();

        let hours = now.getHours();
        let minutes = now.getMinutes();
        let seconds = now.getSeconds();

        if (hours < 10) hours = "0" + hours;
        if (minutes < 10) minutes = "0" + minutes;
        if (seconds < 10) seconds = "0" + seconds;

        timeDisplay.textContent = `${hours}:${minutes}:${seconds}`;
    }

setInterval(updateClock, 1000);
updateClock();
