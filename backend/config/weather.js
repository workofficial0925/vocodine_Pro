// Handles fetching real weather data from OpenWeatherMap API
// Uses Geocoding API + 5-day forecast API

import axios from "axios";

/**
 * Fetch weather forecast for a given date and location.
 * Uses Geocoding API to get lat/lon, then 5-day forecast API.
 * @param {string} dateString - Booking date (YYYY-MM-DD)
 * @param {string} city - City name (default: Delhi)
 * @param {string} countryCode - Country code (default: IN)
 * @returns {Object} { temperature, condition, description }
 */

export async function getWeatherForDate(
  dateString,
  city = "Delhi",
  countryCode = "IN"
) {
  const apiKey = process.env.OPEN_WEATHER_API_KEY;
  if (!apiKey) throw new Error("Missing OpenWeatherMap API key");

  try {
    // Get coordinates from city using Geocoding API
    const geoResponse = await axios.get(
      "http://api.openweathermap.org/geo/1.0/direct",
      {
        params: {
          q: `${city},${countryCode}`,
          limit: 1,
          appid: apiKey,
        },
      }
    );

    if (!geoResponse.data.length) {
      throw new Error(`Location not found: ${city},${countryCode}`);
    }

    const { lat, lon } = geoResponse.data[0];

    // Fetch 5-day / 3-hour forecast using lat/lon
    const forecastResponse = await axios.get(
      "https://api.openweathermap.org/data/2.5/forecast",
      {
        params: {
          lat,
          lon,
          units: "metric",
          appid: apiKey,
        },
      }
    );

    const forecasts = forecastResponse.data.list;

    if (!forecasts || !forecasts.length) {
      throw new Error("No forecast data available");
    }

    // Find the forecast closest to the target booking date (00:00 by default)
    const targetTime = new Date(dateString).getTime();
    let closestForecast = forecasts[0];
    let minDiff = Math.abs(new Date(forecasts[0].dt_txt).getTime() - targetTime);

    forecasts.forEach((item) => {
      const diff = Math.abs(new Date(item.dt_txt).getTime() - targetTime);
      if (diff < minDiff) {
        closestForecast = item;
        minDiff = diff;
      }
    });


    return {
      temperature: closestForecast.main.temp, // °C
      condition: closestForecast.weather[0].main, // Clear, Clouds, Rain, etc.
      description: closestForecast.weather[0].description, // clear sky, light rain
    };
  } catch (error) {
    console.error("Weather API error:", error.response?.data || error.message);
    throw new Error("Failed to fetch weather data");
  }
}
