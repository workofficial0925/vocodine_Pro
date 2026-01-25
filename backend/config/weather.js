// // Handles fetching real weather data from OpenWeatherMap API
// // Uses Geocoding API + 5-day forecast API

// import axios from "axios";

// /**
//  * Fetch weather forecast for a given date and location.
//  * Uses Geocoding API to get lat/lon, then 5-day forecast API.
//  * @param {string} dateString - Booking date (YYYY-MM-DD)
//  * @param {string} city - City name (default: Delhi)
//  * @param {string} countryCode - Country code (default: IN)
//  * @returns {Object} { temperature, condition, description }
//  */

// export async function getWeatherForDate(
//   dateString,
//   city = "Delhi",
//   countryCode = "IN"
// ) {
//   const apiKey = process.env.OPEN_WEATHER_API_KEY;
//   if (!apiKey) throw new Error("Missing OpenWeatherMap API key");

//   try {
//     // Get coordinates from city using Geocoding API
//     const geoResponse = await axios.get(
//       "http://api.openweathermap.org/geo/1.0/direct",
//       {
//         params: {
//           q: `${city},${countryCode}`,
//           limit: 1,
//           appid: apiKey,
//         },
//       }
//     );

//     if (!geoResponse.data.length) {
//       throw new Error(`Location not found: ${city},${countryCode}`);
//     }

//     const { lat, lon } = geoResponse.data[0];

//     // Fetch 5-day / 3-hour forecast using lat/lon
//     const forecastResponse = await axios.get(
//       "https://api.openweathermap.org/data/2.5/forecast",
//       {
//         params: {
//           lat,
//           lon,
//           units: "metric",
//           appid: apiKey,
//         },
//       }
//     );

//     const forecasts = forecastResponse.data.list;

//     if (!forecasts || !forecasts.length) {
//       throw new Error("No forecast data available");
//     }

//     // Find the forecast closest to the target booking date (00:00 by default)
//     const targetTime = new Date(dateString).getTime();
//     let closestForecast = forecasts[0];
//     let minDiff = Math.abs(new Date(forecasts[0].dt_txt).getTime() - targetTime);

//     forecasts.forEach((item) => {
//       const diff = Math.abs(new Date(item.dt_txt).getTime() - targetTime);
//       if (diff < minDiff) {
//         closestForecast = item;
//         minDiff = diff;
//       }
//     });


//     return {
//       temperature: closestForecast.main.temp, // °C
//       condition: closestForecast.weather[0].main, // Clear, Clouds, Rain, etc.
//       description: closestForecast.weather[0].description, // clear sky, light rain
//     };
//   } catch (error) {
//     console.error("Weather API error:", error.response?.data || error.message);
//     throw new Error("Failed to fetch weather data");
//   }
// }


// import axios from "axios";

// export async function getWeatherForDate(
//   dateString,
//   city = "Delhi",
//   countryCode = "IN"
// ) {
//   const apiKey = process.env.OPEN_WEATHER_API_KEY;
//   if (!apiKey) throw new Error("Missing OpenWeatherMap API key");

//   try {
//     const geoResponse = await axios.get(
//       "https://api.openweathermap.org/geo/1.0/direct",
//       {
//         params: { q: `${city},${countryCode}`, limit: 1, appid: apiKey },
//       }
//     );
//     if (!geoResponse.data.length)
//       throw new Error(`Location not found: ${city},${countryCode}`);

//     const { lat, lon } = geoResponse.data[0];

//     const forecastResponse = await axios.get(
//       "https://api.openweathermap.org/data/2.5/forecast",
//       { params: { lat, lon, units: "metric", appid: apiKey } }
//     );

//     const forecasts = forecastResponse.data.list;
//     if (!forecasts.length) throw new Error("No forecast data available");

//     const targetDate = new Date(dateString);
//     const targetDay = targetDate.getDate();
//     const targetMonth = targetDate.getMonth();
//     const targetYear = targetDate.getFullYear();

//     const forecastsForDay = forecasts.filter((item) => {
//       const fDate = new Date(item.dt_txt);
//       return (
//         fDate.getDate() === targetDay &&
//         fDate.getMonth() === targetMonth &&
//         fDate.getFullYear() === targetYear
//       );
//     });

//     if (!forecastsForDay.length) throw new Error("No forecast data for date");

//     let closestForecast = forecastsForDay[0];
//     let minDiff = Math.abs(new Date(forecastsForDay[0].dt_txt).getHours() - 12);

//     forecastsForDay.forEach((item) => {
//       const diff = Math.abs(new Date(item.dt_txt).getHours() - 12);
//       if (diff < minDiff) {
//         closestForecast = item;
//         minDiff = diff;
//       }
//     });

//     const condition = closestForecast.weather[0].main.toLowerCase();
//     let advice = "Indoor seating recommended.";

//     if (condition.includes("clear") || condition.includes("clouds"))
//       advice = "Perfect weather for outdoor dining!";
//     else if (condition.includes("rain") || condition.includes("thunderstorm"))
//       advice = "Looks like rain. Indoor seating would be better.";

//     return {
//       temperature: closestForecast.main.temp,
//       condition: closestForecast.weather[0].main,
//       description: closestForecast.weather[0].description,
//       advice,
//     };
//   } catch (error) {
//     console.error("Weather API error:", error.response?.data || error.message);
//     return {
//       temperature: null,
//       condition: "Unknown",
//       description: "Unavailable",
//       advice: "Weather info unavailable. Indoor seating recommended.",
//     };
//   }
// }

// import axios from "axios";

// export async function getWeatherForDate(dateString, city = "Delhi", countryCode = "IN") {
//   const apiKey = process.env.OPEN_WEATHER_API_KEY;
//   if (!apiKey) throw new Error("Missing OpenWeatherMap API key in .env");

//   try {
//     // Step 1: Get coordinates for the city
//     const geo = await axios.get("https://api.openweathermap.org/geo/1.0/direct", {
//       params: { q: `${city},${countryCode}`, limit: 1, appid: apiKey },
//     });
    
//     if (!geo.data.length) throw new Error("City not found");
//     const { lat, lon } = geo.data[0];

//     // Step 2: Get 5-day forecast
//     const forecastRes = await axios.get("https://api.openweathermap.org/data/2.5/forecast", {
//       params: { lat, lon, units: "metric", appid: apiKey }
//     });

//     const targetDate = new Date(dateString).toDateString();
    
//     // Step 3: Find the forecast closest to noon for that date
//     const dayForecast = forecastRes.data.list.find(item => 
//       new Date(item.dt_txt).toDateString() === targetDate
//     ) || forecastRes.data.list[0];

//     const condition = dayForecast.weather[0].main.toLowerCase();
//     let advice = "Outdoor seating would be lovely!";

//     if (condition.includes("rain") || condition.includes("storm") || condition.includes("drizzle")) {
//       advice = "It might rain. I recommend our cozy indoor area.";
//     } else if (dayForecast.main.temp < 15) {
//       advice = "It's a bit chilly. Indoor seating might be more comfortable.";
//     }

//     return {
//       temperature: dayForecast.main.temp,
//       condition: dayForecast.weather[0].main,
//       advice: advice
//     };
//   } catch (error) {
//     return {
//       temperature: null,
//       condition: "Unknown",
//       advice: "Weather info unavailable. Indoor seating is a safe bet!"
//     };
//   }
// }

import axios from "axios";

export async function getWeatherForDate(dateString, city = "Delhi", countryCode = "IN") {
  const apiKey = process.env.OPEN_WEATHER_API_KEY;
  if (!apiKey) throw new Error("Missing OpenWeatherMap API key in .env");

  try {
    const geo = await axios.get("https://api.openweathermap.org/geo/1.0/direct", {
      params: { q: `${city},${countryCode}`, limit: 1, appid: apiKey },
    });
    
    if (!geo.data.length) throw new Error(`Location not found: ${city}`);
    const { lat, lon } = geo.data[0];

    const forecastRes = await axios.get("https://api.openweathermap.org/data/2.5/forecast", {
      params: { lat, lon, units: "metric", appid: apiKey }
    });

    const targetDate = new Date(dateString).toDateString();
    
    // Finding the forecast entry for the selected date
    const dayForecast = forecastRes.data.list.find(item => 
      new Date(item.dt_txt).toDateString() === targetDate
    ) || forecastRes.data.list[0];

    // Returning only the raw data as requested
    return {
      temperature: dayForecast.main.temp,
      condition: dayForecast.weather[0].main,
      description: dayForecast.weather[0].description
    };
  } catch (error) {
    console.error("Weather Service Error:", error.message);
    return {
      temperature: null,
      condition: "Unknown",
      description: "Unavailable"
    };
  }
}