const axios = require('axios');

/**
 * Checks weather for Start, Middle, and End points of a route.
 * @param {Object} start - { lat: number, lon: number }
 * @param {Object} end - { lat: number, lon: number }
 * @returns {Promise<Object>} - { isSafe: boolean, rainAlert: boolean, message: string }
 */
const checkRouteWeather = async (start, end) => {
    const apiKey = process.env.OPENWEATHER_API_KEY;

    if (!apiKey) {
        console.error("OPENWEATHER_API_KEY is missing in .env");
        return { isSafe: true, rainAlert: false, message: "Weather data unavailable (API Key missing)." };
    }

    try {
        // 1. Calculate Midpoint
        const mid = {
            lat: (start.lat + end.lat) / 2,
            lon: (start.lon + end.lon) / 2
        };

        const points = [
            { name: 'Start', ...start },
            { name: 'Middle', ...mid },
            { name: 'End', ...end }
        ];

        // 2. Fetch Weather for all points in parallel
        const weatherPromises = points.map(point =>
            axios.get(`https://api.openweathermap.org/data/2.5/weather?lat=${point.lat}&lon=${point.lon}&appid=${apiKey}&units=metric`)
        );

        const responses = await Promise.all(weatherPromises);

        let rainAlert = false;
        let badWeatherPoints = [];

        // 3. Analyze Data
        responses.forEach((res, index) => {
            const weatherMain = res.data.weather[0].main; // e.g., "Rain", "Clear", "Clouds"
            const description = res.data.weather[0].description;
            const pointName = points[index].name;

            // Check for Rain (Rain, Drizzle, Thunderstorm, Snow)
            // OpenWeatherMap Group Codes: 2xx (Thunder), 3xx (Drizzle), 5xx (Rain), 6xx (Snow)
            const id = res.data.weather[0].id;

            if (id >= 200 && id < 700) { // All precipitations
                rainAlert = true;
                badWeatherPoints.push(`${pointName}: ${weatherMain} (${description})`);
            }
        });

        // 4. Construct Result
        if (rainAlert) {
            return {
                isSafe: false,
                rainAlert: true,
                message: `Rain detected at ${badWeatherPoints.join(', ')}. Ride carefully!`
            };
        } else {
            return {
                isSafe: true,
                rainAlert: false,
                message: "Route is clear! No rain detected."
            };
        }

    } catch (error) {
        console.error("Weather API Error:", error.message);
        return { isSafe: true, rainAlert: false, message: "Could not fetch weather data." };
    }
};

module.exports = { checkRouteWeather };
