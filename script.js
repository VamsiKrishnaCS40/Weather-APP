document.getElementById('weather-form').addEventListener('submit', function(e) {
    e.preventDefault();
    const city = document.getElementById('city-input').value.trim();
    if (city) {
        getWeather(city);
    }
});

document.getElementById('city-input').addEventListener('input', function(e) {
    const query = e.target.value.trim();
    if (query.length >= 3) {
        fetchCitySuggestions(query);
    } else {
        clearSuggestions();
    }
});

function clearSuggestions() {
    const datalist = document.getElementById('city-suggestions');
    datalist.innerHTML = '';
}

async function fetchCitySuggestions(query) {
    try {
        const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5&addressdetails=1`);
        if (!response.ok) return;
        const data = await response.json();
        const datalist = document.getElementById('city-suggestions');
        datalist.innerHTML = '';
        data.forEach(item => {
            const option = document.createElement('option');
            option.value = item.display_name;
            datalist.appendChild(option);
        });
    } catch (error) {
        console.error('Error fetching suggestions:', error);
    }
}

function getWeatherDescription(code) {
    const descriptions = {
        0: 'Clear sky',
        1: 'Mainly clear',
        2: 'Partly cloudy',
        3: 'Overcast',
        45: 'Fog',
        48: 'Depositing rime fog',
        51: 'Light drizzle',
        53: 'Moderate drizzle',
        55: 'Dense drizzle',
        56: 'Light freezing drizzle',
        57: 'Dense freezing drizzle',
        61: 'Slight rain',
        63: 'Moderate rain',
        65: 'Heavy rain',
        66: 'Light freezing rain',
        67: 'Heavy freezing rain',
        71: 'Slight snow fall',
        73: 'Moderate snow fall',
        75: 'Heavy snow fall',
        77: 'Snow grains',
        80: 'Slight rain showers',
        81: 'Moderate rain showers',
        82: 'Violent rain showers',
        85: 'Slight snow showers',
        86: 'Heavy snow showers',
        95: 'Thunderstorm',
        96: 'Thunderstorm with slight hail',
        99: 'Thunderstorm with heavy hail'
    };
    return descriptions[code] || 'Unknown';
}

async function getWeather(city) {
    const resultDiv = document.getElementById('weather-result');
    const loadingDiv = document.getElementById('loading');
    const button = document.querySelector('button');

    resultDiv.innerHTML = '';
    loadingDiv.style.display = 'block';
    button.disabled = true;

    try {
        // Geocode city to lat/lon
        const geoResponse = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(city)}`);
        if (!geoResponse.ok) throw new Error('Geocoding failed');
        const geoData = await geoResponse.json();
        if (geoData.length === 0) {
            throw new Error('City not found');
        }
        const lat = geoData[0].lat;
        const lon = geoData[0].lon;

        // Fetch weather
        const weatherResponse = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`);
        if (!weatherResponse.ok) throw new Error('Weather fetch failed');
        const weatherData = await weatherResponse.json();
        const current = weatherData.current_weather;

        resultDiv.innerHTML = `
            <div class="weather-card">
                <h2>Weather in ${city}</h2>
                <p><strong>Temperature:</strong> ${current.temperature}°C</p>
                <p><strong>Condition:</strong> ${getWeatherDescription(current.weathercode)}</p>
                <p><strong>Wind Speed:</strong> ${current.windspeed} km/h</p>
                <p><strong>Wind Direction:</strong> ${current.winddirection}°</p>
                <p><strong>Time:</strong> ${current.time}</p>
            </div>
        `;
    } catch (error) {
        resultDiv.innerHTML = `<p class="error">Error: ${error.message}</p>`;
        console.error(error);
    } finally {
        loadingDiv.style.display = 'none';
        button.disabled = false;
    }
}