import { isCoordinate, toPlace } from "./location.js";

// Every host contacted by the app. vite.config.js builds the CSP from this.
export const API = {
  forecast: "https://api.open-meteo.com/v1/forecast",
  air: "https://air-quality-api.open-meteo.com/v1/air-quality",
  search: "https://geocoding-api.open-meteo.com/v1/search"
};
export const TIMEOUT_MS = 10000;

const CURRENT = [
  "temperature_2m", "apparent_temperature", "relative_humidity_2m", "is_day", "weather_code",
  "surface_pressure", "wind_speed_10m", "wind_direction_10m", "visibility"
];
const HOURLY = ["temperature_2m", "weather_code", "precipitation_probability", "is_day"];
const DAILY = [
  "weather_code", "temperature_2m_max", "temperature_2m_min", "sunrise", "sunset",
  "uv_index_max", "precipitation_probability_max"
];

async function getJson(url, params, signal) {
  const controller = new AbortController();
  const cancel = () => controller.abort();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    cancel();
  }, TIMEOUT_MS);
  signal?.addEventListener("abort", cancel);
  try {
    const response = await fetch(`${url}?${new URLSearchParams(params)}`, { signal: controller.signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const body = await response.json();
    if (!body || body.error) throw new Error("The service reported an error");
    return body;
  } catch (error) {
    if (timedOut) throw new DOMException("The request timed out", "TimeoutError");
    throw error;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", cancel);
  }
}

const isForecast = body =>
  typeof body.timezone === "string" &&
  typeof body.current?.time === "string" &&
  Number.isFinite(body.current.temperature_2m) &&
  Array.isArray(body.hourly?.time) &&
  Array.isArray(body.hourly.temperature_2m) &&
  Array.isArray(body.daily?.time) &&
  Array.isArray(body.daily.temperature_2m_max);

export async function getForecast({ lat, lon }, signal) {
  const body = await getJson(API.forecast, {
    latitude: lat,
    longitude: lon,
    current: CURRENT,
    hourly: HOURLY,
    daily: DAILY,
    timezone: "auto"
  }, signal);
  if (!isForecast(body)) throw new Error("Unexpected forecast response");
  return body;
}

export async function getAirQuality({ lat, lon }, signal) {
  const body = await getJson(API.air, {
    latitude: lat,
    longitude: lon,
    current: ["us_aqi", "pm2_5"]
  }, signal);
  if (!Number.isFinite(body.current?.us_aqi)) throw new Error("No air quality reading");
  return { aqi: body.current.us_aqi, pm25: body.current.pm2_5 };
}

export async function searchPlaces(name, signal) {
  const body = await getJson(API.search, { name, count: 5, language: "en", format: "json" }, signal);
  // `results` is absent, not empty, when nothing matches.
  const results = Array.isArray(body.results) ? body.results : [];
  return results
    .filter(r => typeof r?.name === "string" && isCoordinate(r.latitude, r.longitude))
    .map(r => ({
      ...toPlace(r.name, r.latitude, r.longitude),
      label: [r.name, r.admin1, r.country].filter(Boolean).join(", ")
    }));
}
